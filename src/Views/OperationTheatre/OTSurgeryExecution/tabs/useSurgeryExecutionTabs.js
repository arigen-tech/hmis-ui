import { useEffect, useRef, useState } from "react";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../../Components/Pagination";
import { getActiveStorage, getRequest, postRequest } from "../../../../service/apiService";
import {
  GET_ALL_DRUGS_BY_SECTION,
  GET_BED_DETAILS_BY_WARD,
  GET_ITEM_BATCHES,
  GET_MEDICAL_CONSUMABLE_ITEMS,
  MAS_ANAESTHESIA_TYPE,
  MAS_ASA_GRADE,
  MAS_OT_CHECKLIST,
  MAS_SURGERY_BY_SURGERY_TYPE,
  MAS_SURGERY_TYPE_GET_ALL,
  OT_TEAM_MEMBER,
  PAC_ASSESSMENT_BY_BOOKING,
  POST_RECOVERY_BED_TRANSFER,
  SURGERY_ANAESTHESIA,
  SURGERY_CONSUMABLE,
  SURGERY_DETAIL,
  SURGERY_DRUG,
  SURGERY_DRUG_CONSUMABLE_TEMPLATE,
  SURGERY_SIGNOUT,
} from "../../../../config/apiConfig";
import { OT_RECOVERY_WARD_ID } from "../../../../config/constants";

// Helper to safely convert datetime to ISO string or null
const toIsoStringOrNull = (val) => {
  if (!val) return null;
  try {
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d.toISOString();
  } catch {
    return null;
  }
};

// Helper to convert API datetime string or Date into "YYYY-MM-DDTHH:mm" for datetime-local inputs
const toDateTimeLocal = (val) => {
  if (!val) return "";
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${val.getFullYear()}-${pad(val.getMonth() + 1)}-${pad(val.getDate())}T${pad(val.getHours())}:${pad(val.getMinutes())}`;
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(str) && !/[Zz]|[+-]\d{2}:?\d{2}$/.test(str)) {
    return str.replace(" ", "T").slice(0, 16);
  }
  const d = new Date(str);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Helper to convert "Yes"/"No" or boolean to "Y"/"N" flag for DB
const toYesNoFlag = (val, defaultVal = "N") => {
  if (val === undefined || val === null || val === "") return defaultVal;
  const s = String(val).trim().toUpperCase();
  if (s === "YES" || s === "Y" || s === "TRUE" || s === "1") return "Y";
  if (s === "NO" || s === "N" || s === "FALSE" || s === "0") return "N";
  return defaultVal;
};

// Helper to convert "Y"/"N" DB flag to "Yes"/"No" UI option
const fromYesNoFlag = (val, defaultVal = "No") => {
  if (val === undefined || val === null || val === "") return defaultVal;
  const s = String(val).trim().toUpperCase();
  if (s === "Y" || s === "YES" || s === "TRUE" || s === "1") return "Yes";
  if (s === "N" || s === "NO" || s === "FALSE" || s === "0") return "No";
  return defaultVal;
};

const useSurgeryExecutionTabs = ({
  activeTab,
  appliedFilters,
  checkAnesthesiaRequired,
  currentPage,
  fetchPatientSurgeryWorklist,
  getLoggedInUserName,
  selectedPatient,
  setActiveTab,
  setLoading,
  setSelectedPatient,
  setView,
  showPopup,
}) => {
  // Anaesthesia Type master dropdown states
  const [anaesthesiaTypes, setAnaesthesiaTypes] = useState([]);
  const [loadingAnaesthesiaTypes, setLoadingAnaesthesiaTypes] = useState(false);

  const fetchAnaesthesiaTypes = async () => {
    setLoadingAnaesthesiaTypes(true);
    try {
      const res = await getRequest(`${MAS_ANAESTHESIA_TYPE}/getAll/1`);
      if (res?.response && Array.isArray(res.response)) {
        const activeTypes = res.response.filter(
          (item) => String(item.status || "Y").toUpperCase() === "Y"
        );
        setAnaesthesiaTypes(activeTypes);
      } else {
        setAnaesthesiaTypes([]);
      }
    } catch (error) {
      console.error("Error fetching anaesthesia types:", error);
      setAnaesthesiaTypes([]);
    } finally {
      setLoadingAnaesthesiaTypes(false);
    }
  };

  // ASA Grade master dropdown states
  const [asaGrades, setAsaGrades] = useState([]);
  const [loadingAsaGrades, setLoadingAsaGrades] = useState(false);

  const fetchAsaGrades = async () => {
    setLoadingAsaGrades(true);
    try {
      const res = await getRequest(`${MAS_ASA_GRADE}/getAll/1?page=0&size=50`);
      const items = Array.isArray(res?.response?.content)
        ? res.response.content
        : Array.isArray(res?.response)
          ? res.response
          : [];
      const activeGrades = items.filter(
        (item) => String(item.status || "Y").toUpperCase() === "Y"
      );
      setAsaGrades(activeGrades);
    } catch (error) {
      console.error("Error fetching ASA grades:", error);
      setAsaGrades([]);
    } finally {
      setLoadingAsaGrades(false);
    }
  };

  // Post-Op Sign-Out Checklist master states
  const [signOutChecklistItems, setSignOutChecklistItems] = useState([]);
  const [loadingSignOutChecklist, setLoadingSignOutChecklist] = useState(false);
  const [signOutChecklistAnswers, setSignOutChecklistAnswers] = useState({});

  const fetchSignOutChecklistItems = async () => {
    setLoadingSignOutChecklist(true);
    try {
      const res = await getRequest(`${MAS_OT_CHECKLIST}/getAll/1?checklistStage=POST_OP`);
      const rawList = Array.isArray(res?.response)
        ? res.response
        : Array.isArray(res?.response?.content)
          ? res.response.content
          : [];
      const normalized = rawList
        .filter((item) => String(item.status || "Y").toUpperCase() === "Y")
        .map((item) => ({
          checklistId: item.checklistId,
          checklistCode: item.checklistCode || "",
          checklistStage: item.checklistStage || "POST_OP",
          checklistName: item.checklistName || "-",
          isMandatory: String(item.isMandatory || "N").toUpperCase() === "Y",
          allowNa: String(item.allowNa || "N").toUpperCase() === "Y",
          displayOrder:
            item.displayOrder !== null && item.displayOrder !== undefined
              ? Number(item.displayOrder)
              : Number.MAX_SAFE_INTEGER,
        }))
        .sort((a, b) =>
          a.displayOrder !== b.displayOrder
            ? a.displayOrder - b.displayOrder
            : (a.checklistId ?? 0) - (b.checklistId ?? 0)
        );
      setSignOutChecklistItems(normalized);
    } catch (error) {
      console.error("Error fetching post-op sign-out checklist items:", error);
      setSignOutChecklistItems([]);
    } finally {
      setLoadingSignOutChecklist(false);
    }
  };

  useEffect(() => {
    fetchAnaesthesiaTypes();
    fetchAsaGrades();
    fetchSignOutChecklistItems();
    fetchAdditionalSurgeryTypes();
    fetchRecoveryWardBeds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Post-Op Sign-Out: Patient Transfer to Post-Operative Recovery Ward
  const [recoveryWardBeds, setRecoveryWardBeds] = useState([]);
  const [loadingRecoveryWardBeds, setLoadingRecoveryWardBeds] = useState(false);
  const [selectedRecoveryBedId, setSelectedRecoveryBedId] = useState("");
  const [transferringToRecovery, setTransferringToRecovery] = useState(false);

  const fetchRecoveryWardBeds = async () => {
    setLoadingRecoveryWardBeds(true);
    try {
      const res = await getRequest(`${GET_BED_DETAILS_BY_WARD}/${OT_RECOVERY_WARD_ID}`);
      const rawBeds = Array.isArray(res?.response)
        ? res.response
        : Array.isArray(res)
          ? res
          : [];
      setRecoveryWardBeds(rawBeds);
      if (rawBeds.length > 0) {
        setSelectedRecoveryBedId((prev) => {
          const stillValid = rawBeds.some(
            (bed) => String(bed.bedId) === String(prev)
          );
          return stillValid ? prev : String(rawBeds[0].bedId);
        });
      } else {
        setSelectedRecoveryBedId("");
      }
    } catch (error) {
      console.error("Error fetching post-operative recovery ward beds:", error);
      setRecoveryWardBeds([]);
    } finally {
      setLoadingRecoveryWardBeds(false);
    }
  };

  const handleTransferToRecoveryWard = async () => {
    if (isSelectedPatientPacPending) {
      showPopup("PAC Clearance is pending for this patient. Cannot transfer.", "warning");
      return;
    }

    const hasAssignedBed =
      selectedPatient?.bedId !== null &&
      selectedPatient?.bedId !== undefined &&
      selectedPatient?.bedId !== "";
    if (hasAssignedBed) {
      showPopup("Patient is already transferred to a recovery bed.", "warning");
      return;
    }

    if (String(selectedPatient?.worklistStatus || "").trim().toUpperCase() !== "Y") {
      showPopup(
        "Patient transfer is enabled only when surgery status is active (Y) and bed is not assigned.",
        "warning"
      );
      return;
    }

    const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
    if (!bookingId || bookingId <= 0) {
      showPopup("Valid OT Booking ID is required.", "error");
      return;
    }

    const bedId = Number(selectedRecoveryBedId) || 0;
    if (!bedId || bedId <= 0) {
      showPopup("Please select a bed in Post-Operative Recovery ward.", "warning");
      return;
    }

    setTransferringToRecovery(true);
    try {
      const res = await postRequest(POST_RECOVERY_BED_TRANSFER, {
        otBookingId: bookingId,
        bedId,
      });
      showPopup(
        res?.message || "Patient transferred to Post-Operative Recovery ward successfully!",
        "success"
      );
      setSelectedPatient((prev) => (prev ? { ...prev, bedId } : prev));
      setSelectedRecoveryBedId("");
      fetchRecoveryWardBeds();
      fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
    } catch (error) {
      console.error("Error transferring patient to post-operative ward:", error);
      showPopup(
        error?.message ||
          error?.response?.message ||
          "Failed to transfer patient to Post-Operative Recovery ward.",
        "error"
      );
    } finally {
      setTransferringToRecovery(false);
    }
  };

  // Post-Op Sign-Out: Additional Surgery master states
  const [additionalSurgeryTypes, setAdditionalSurgeryTypes] = useState([]);
  const [loadingAdditionalSurgeryTypes, setLoadingAdditionalSurgeryTypes] = useState(false);
  const [additionalSurgeryOptions, setAdditionalSurgeryOptions] = useState([]);
  const [loadingAdditionalSurgeries, setLoadingAdditionalSurgeries] = useState(false);
  const [selectedAdditionalSurgeryTypeId, setSelectedAdditionalSurgeryTypeId] = useState("");
  const [selectedAdditionalSurgeryId, setSelectedAdditionalSurgeryId] = useState("");
  const [additionalSurgeries, setAdditionalSurgeries] = useState([]);

  const fetchAdditionalSurgeryTypes = async () => {
    setLoadingAdditionalSurgeryTypes(true);
    try {
      const res = await getRequest(MAS_SURGERY_TYPE_GET_ALL);
      const rawList = Array.isArray(res?.response)
        ? res.response
        : Array.isArray(res?.response?.content)
          ? res.response.content
          : [];
      const activeTypes = rawList.filter(
        (item) => String(item.status || "Y").toUpperCase() === "Y"
      );
      setAdditionalSurgeryTypes(activeTypes);
    } catch (error) {
      console.error("Error fetching surgery types:", error);
      setAdditionalSurgeryTypes([]);
    } finally {
      setLoadingAdditionalSurgeryTypes(false);
    }
  };

  const handleAdditionalSurgeryTypeChange = async (surgeryTypeId) => {
    setSelectedAdditionalSurgeryTypeId(surgeryTypeId);
    setSelectedAdditionalSurgeryId("");
    if (!surgeryTypeId) {
      setAdditionalSurgeryOptions([]);
      return;
    }

    setLoadingAdditionalSurgeries(true);
    try {
      const res = await getRequest(`${MAS_SURGERY_BY_SURGERY_TYPE}/${surgeryTypeId}`);
      const rawList = Array.isArray(res?.response)
        ? res.response
        : Array.isArray(res?.response?.content)
          ? res.response.content
          : [];
      const activeSurgeries = rawList.filter(
        (item) => String(item.status || "Y").toUpperCase() === "Y"
      );
      setAdditionalSurgeryOptions(activeSurgeries);
    } catch (error) {
      console.error("Error fetching surgeries by surgery type:", error);
      setAdditionalSurgeryOptions([]);
    } finally {
      setLoadingAdditionalSurgeries(false);
    }
  };

  const handleAdditionalSurgeryChange = (surgeryId) => {
    setSelectedAdditionalSurgeryId(surgeryId);
  };

  const handleAddAdditionalSurgery = () => {
    if (isSelectedPatientPacPending) {
      showPopup("PAC Clearance is pending for this patient. Cannot add surgery.", "warning");
      return;
    }
    if (String(signOutMeta?.checklistStatus || "").toUpperCase() === "S") {
      showPopup("Surgical Sign-Out is already finalized and cannot be modified.", "warning");
      return;
    }
    if (!selectedAdditionalSurgeryTypeId || !selectedAdditionalSurgeryId) {
      showPopup("Please select both Surgery Type and Surgery.", "warning");
      return;
    }

    const selectedSurgery = additionalSurgeryOptions.find(
      (item) => String(item.surgeryId) === String(selectedAdditionalSurgeryId)
    );
    if (!selectedSurgery) {
      showPopup("Selected surgery not found.", "error");
      return;
    }

    if (
      selectedSurgery.amount === null ||
      selectedSurgery.amount === undefined ||
      selectedSurgery.amount === "" ||
      Number.isNaN(Number(selectedSurgery.amount))
    ) {
      showPopup(
        `Please add billing for "${selectedSurgery.surgeryName}" first before adding it.`,
        "warning"
      );
      return;
    }

    const alreadyInAdditional = additionalSurgeries.some(
      (item) => String(item.surgeryId) === String(selectedSurgery.surgeryId)
    );
    if (alreadyInAdditional) {
      showPopup(`"${selectedSurgery.surgeryName}" is already added.`, "warning");
      return;
    }

    const alreadyInPlanned =
      Array.isArray(selectedPatient?.surgeries) &&
      selectedPatient.surgeries.some(
        (item) => String(item.surgeryId) === String(selectedSurgery.surgeryId)
      );
    if (alreadyInPlanned) {
      showPopup(
        `"${selectedSurgery.surgeryName}" is already included in the planned surgeries.`,
        "warning"
      );
      return;
    }

    const addedBy =
      (getLoggedInUserName && getLoggedInUserName()) ||
      sessionStorage.getItem("loggedInUserName") ||
      localStorage.getItem("loggedInUserName") ||
      sessionStorage.getItem("userName") ||
      localStorage.getItem("userName") ||
      sessionStorage.getItem("username") ||
      localStorage.getItem("username") ||
      "User";
    const remarkLine = `Additional surgery - ${selectedSurgery.surgeryName || "-"} (${selectedSurgery.surgeryId}) added by ${addedBy}`;

    setAdditionalSurgeries((prev) => [
      ...prev,
      {
        surgeryId: selectedSurgery.surgeryId,
        surgeryCode: selectedSurgery.surgeryCode || "",
        surgeryName: selectedSurgery.surgeryName || "-",
        surgeryTypeId: selectedSurgery.surgeryTypeId || Number(selectedAdditionalSurgeryTypeId),
        surgeryTypeName:
          selectedSurgery.surgeryTypeName ||
          additionalSurgeryTypes.find(
            (st) => String(st.surgeryTypeId) === String(selectedAdditionalSurgeryTypeId)
          )?.surgeryTypeName ||
          "-",
        surgeryLevel: selectedSurgery.surgeryLevel || "-",
        amount: Number(selectedSurgery.amount),
      },
    ]);
    setSignOut((prev) => {
      const existing = (prev.additionalSurgeryRemark || "").trim();
      return {
        ...prev,
        additionalSurgeryRemark: existing ? `${existing}\n${remarkLine}` : remarkLine,
      };
    });
    setSelectedAdditionalSurgeryId("");
  };

  const handleRemoveAdditionalSurgery = (surgeryId) => {
    const removedItem = additionalSurgeries.find(
      (item) => String(item.surgeryId) === String(surgeryId)
    );
    setAdditionalSurgeries((prev) =>
      prev.filter((item) => String(item.surgeryId) !== String(surgeryId))
    );
    if (removedItem) {
      const targetToken = `(${removedItem.surgeryId}) added by `;
      setSignOut((prev) => {
        const remainingLines = String(prev.additionalSurgeryRemark || "")
          .split("\n")
          .filter((line) => !line.includes(targetToken));
        return {
          ...prev,
          additionalSurgeryRemark: remainingLines.join("\n").trim(),
        };
      });
    }
  };

  // ==================== EXECUTION VIEW: TAB STATE ====================

  // ----- Anaesthesia -----
  const [anaesthesia, setAnaesthesia] = useState({
    anaesthesiaTypeId: "",
    anaesthesiaType: "",
    anaesthesiaTypePrice: 0,
    anaesthetist: "",
    anaesthetistId: null,
    assistantAnaesthetist: "",
    assistantAnaesthetistId: null,
    anaesthesiaStart: "",
    anaesthesiaEnd: "",
    airwayManagement: "",
    asaGradeId: "",
    asaGrade: "",
    preInductionBP: "",
    preInductionPulse: "",
    preInductionSpO2: "",
    anaesthesiaNotes: "",
    complication: "No",
    complicationDetails: "",
  });

  const [savingAnaesthesia, setSavingAnaesthesia] = useState(false);
  const [isAnaesthesiaSaved, setIsAnaesthesiaSaved] = useState(false);
  const [isOperativeSaved, setIsOperativeSaved] = useState(false);
  const [savingDrugTemplate, setSavingDrugTemplate] = useState(false);
  const [savingConsumableTemplate, setSavingConsumableTemplate] = useState(false);
  const [savingTab, setSavingTab] = useState(null);

  // ==================== FORM VALIDATION ERRORS ====================
  const [anaesthesiaErrors, setAnaesthesiaErrors] = useState({});
  const [operativeErrors, setOperativeErrors] = useState({});
  const [drugErrors, setDrugErrors] = useState({});
  const [consumableErrors, setConsumableErrors] = useState({});

  const validateAnaesthesiaField = (field, value, currentAnaesthesia = anaesthesia) => {
    switch (field) {
      case "anaesthesiaTypeId":
        if (!value) return "Anaesthesia Type is required";
        return "";
      case "anaesthesiaStart":
        if (!value) return "Anaesthesia Start Time is required";
        return "";
      case "anaesthesiaEnd":
        if (
          value &&
          currentAnaesthesia.anaesthesiaStart &&
          new Date(value) < new Date(currentAnaesthesia.anaesthesiaStart)
        ) {
          return "End time cannot be earlier than start time";
        }
        return "";
      case "asaGradeId":
        if (!value) return "ASA Grade is required";
        return "";
      case "preInductionBP": {
        if (!value) return "";
        const val = String(value).trim();
        if (!/^\d{2,3}\/\d{2,3}$/.test(val)) {
          return "Format: Sys/Dia (e.g. 120/80)";
        }
        const [sys, dia] = val.split("/").map(Number);
        if (sys < 50 || sys > 260) return "Systolic typically 50-260";
        if (dia < 30 || dia > 150) return "Diastolic typically 30-150";
        if (sys <= dia) return "Systolic must be > Diastolic";
        return "";
      }
      case "preInductionPulse": {
        if (!value && value !== 0) return "";
        const num = parseInt(value, 10);
        if (isNaN(num) || !/^\d+$/.test(String(value).trim())) return "Invalid pulse rate";
        if (num < 30 || num > 220) return "Typically 30-220 /min";
        return "";
      }
      case "preInductionSpO2": {
        if (!value && value !== 0) return "";
        const num = parseFloat(value);
        if (isNaN(num) || !/^\d+(\.\d+)?$/.test(String(value).trim())) return "Invalid SpO2";
        if (num < 50 || num > 100) return "Typically 50-100%";
        return "";
      }
      case "complicationDetails": {
        if (currentAnaesthesia.complication === "Yes" && (!value || !value.trim())) {
          return "Complication details are required when Complication is Yes";
        }
        return "";
      }
      default:
        return "";
    }
  };

  const handleAnaesthesiaChange = (field, value) => {
    if (field === "preInductionPulse" || field === "preInductionSpO2") {
      if (value !== "" && !/^\d{0,3}$/.test(value)) return;
      if (field === "preInductionSpO2" && Number(value) > 100) return;
    } else if (field === "preInductionBP") {
      if (value !== "" && !/^\d{0,3}(\/\d{0,3})?$/.test(value)) return;
    }

    const updated = { ...anaesthesia, [field]: value };
    if (field === "complication" && value === "No") {
      updated.complicationDetails = "";
    }
    setAnaesthesia(updated);

    if (anaesthesiaErrors[field]) {
      const err = validateAnaesthesiaField(field, value, updated);
      setAnaesthesiaErrors((prev) => ({ ...prev, [field]: err }));
    }
    if (field === "anaesthesiaStart" && anaesthesiaErrors.anaesthesiaEnd) {
      const err = validateAnaesthesiaField("anaesthesiaEnd", updated.anaesthesiaEnd, updated);
      setAnaesthesiaErrors((prev) => ({ ...prev, anaesthesiaEnd: err }));
    }
  };

  const handleAnaesthesiaBlur = (field) => {
    const err = validateAnaesthesiaField(field, anaesthesia[field], anaesthesia);
    setAnaesthesiaErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAllAnaesthesia = () => {
    const fieldsToValidate = [
      "anaesthesiaTypeId",
      "anaesthesiaStart",
      "anaesthesiaEnd",
      "asaGradeId",
      "preInductionBP",
      "preInductionPulse",
      "preInductionSpO2",
      "complicationDetails",
    ];
    const newErrors = {};
    let isValid = true;
    fieldsToValidate.forEach((f) => {
      const err = validateAnaesthesiaField(f, anaesthesia[f], anaesthesia);
      if (err) {
        newErrors[f] = err;
        isValid = false;
      }
    });
    setAnaesthesiaErrors(newErrors);
    return isValid;
  };

  // ----- Drugs Used -----
  const createEmptyDrugRow = (id = 1) => ({
    id,
    drugName: "",
    itemId: null,
    qty: "",
    unit: "",
    batchNo: "",
    stockId: null,
    availableStock: null,
    usedBy: getLoggedInUserName(),
    availableBatches: [],
    loadingBatches: false,
  });

  const [drugRows, setDrugRows] = useState([createEmptyDrugRow(1)]);
  const [savedDrugsList, setSavedDrugsList] = useState([]);
  const [loadingSavedDrugs, setLoadingSavedDrugs] = useState(false);
  const [savedDrugsPage, setSavedDrugsPage] = useState(1);
  const [savedDrugsTotalItems, setSavedDrugsTotalItems] = useState(0);

  const handleAddDrugRow = () => {
    setDrugRows((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1,
        drugName: "",
        itemId: null,
        qty: "",
        unit: "",
        batchNo: "",
        stockId: null,
        availableStock: null,
        usedBy: getLoggedInUserName(),
        availableBatches: [],
        loadingBatches: false,
      },
    ]);
  };

  const handleRemoveDrugRow = (id) => {
    setDrugRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleDrugRowChange = (id, field, value) => {
    setDrugRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  // ----- Inline Drug Dropdown with Scroll Pagination & Batch Fetching State -----
  const [activeDrugDropdownRowId, setActiveDrugDropdownRowId] = useState(null);
  const [showDrugDropdown, setShowDrugDropdown] = useState(false);
  const [drugDropdownOptions, setDrugDropdownOptions] = useState([]);
  const [drugSearchPage, setDrugSearchPage] = useState(0);
  const [drugSearchHasMore, setDrugSearchHasMore] = useState(true);
  const [loadingDrugDropdown, setLoadingDrugDropdown] = useState(false);
  const [drugSearchText, setDrugSearchText] = useState("");
  const [drugDropdownRect, setDrugDropdownRect] = useState(null);
  const drugInputRefs = useRef({});
  const searchTimeoutRef = useRef(null);

  const getHospitalAndDepartmentId = () => {
    const activeStorage = getActiveStorage ? getActiveStorage() : sessionStorage;
    const hospitalId =
      (activeStorage && activeStorage.getItem("hospitalId")) ||
      localStorage.getItem("hospitalId") ||
      sessionStorage.getItem("hospitalId") ||
      "";
    const departmentId =
      (activeStorage && activeStorage.getItem("departmentId")) ||
      localStorage.getItem("departmentId") ||
      sessionStorage.getItem("departmentId") ||
      "";
    return { hospitalId, departmentId };
  };

  const fetchBatchesForItem = async (rowId, itemId) => {
    if (!itemId) return;
    const { hospitalId, departmentId } = getHospitalAndDepartmentId();
    setDrugRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, loadingBatches: true } : r))
    );
    try {
      const response = await getRequest(
        `${GET_ITEM_BATCHES}/${itemId}?hospitalId=${hospitalId}&departmentId=${departmentId}`
      );
      const batches = Array.isArray(response?.response)
        ? response.response
        : Array.isArray(response?.response?.content)
          ? response.response.content
          : [];

      setDrugRows((prev) =>
        prev.map((r) => {
          if (r.id === rowId) {
            const firstBatch = batches.length > 0 ? batches[0] : null;
            return {
              ...r,
              availableBatches: batches,
              loadingBatches: false,
              batchNo: firstBatch ? firstBatch.batchName : (r.batchNo || ""),
              stockId: firstBatch ? firstBatch.stockId : null,
              availableStock: firstBatch
                ? (firstBatch.availableStock ?? firstBatch.batchStock ?? null)
                : null,
            };
          }
          return r;
        })
      );
    } catch (err) {
      console.error("Error fetching medicine batches:", err);
      setDrugRows((prev) =>
        prev.map((r) =>
          r.id === rowId ? { ...r, availableBatches: [], loadingBatches: false } : r
        )
      );
    }
  };

  const updateDrugDropdownRect = (rowId) => {
    const el = drugInputRefs.current[rowId];
    if (el) {
      const rect = el.getBoundingClientRect();
      setDrugDropdownRect({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  useEffect(() => {
    if (!showDrugDropdown || !activeDrugDropdownRowId) return;
    const recalc = () => updateDrugDropdownRect(activeDrugDropdownRowId);
    window.addEventListener("scroll", recalc, true);
    window.addEventListener("resize", recalc);
    return () => {
      window.removeEventListener("scroll", recalc, true);
      window.removeEventListener("resize", recalc);
    };
  }, [showDrugDropdown, activeDrugDropdownRowId]);

  const fetchDrugOptions = async (query = "", page = 0, isLoadMore = false) => {
    if (!query || !query.trim()) {
      if (!isLoadMore) setDrugDropdownOptions([]);
      return;
    }
    if (loadingDrugDropdown || (!drugSearchHasMore && isLoadMore)) return;
    setLoadingDrugDropdown(true);
    try {
      const response = await getRequest(
        `${GET_ALL_DRUGS_BY_SECTION}?flag=1&search=${encodeURIComponent(query.trim())}&page=${page}&size=20`
      );
      const content =
        response?.response?.content ||
        (Array.isArray(response?.response) ? response.response : []) ||
        (Array.isArray(response) ? response : []);

      const isLast =
        response?.response?.last !== undefined
          ? response.response.last
          : content.length < 20;

      setDrugDropdownOptions((prev) =>
        isLoadMore ? [...prev, ...content] : content
      );
      setDrugSearchPage(page);
      setDrugSearchHasMore(!isLast && content.length > 0);
    } catch (err) {
      console.error("Error fetching drug options:", err);
      if (!isLoadMore) setDrugDropdownOptions([]);
    } finally {
      setLoadingDrugDropdown(false);
    }
  };

  const handleDrugDropdownScroll = (e) => {
    const bottom =
      e.target.scrollHeight - e.target.scrollTop <= e.target.clientHeight + 20;
    if (bottom && drugSearchHasMore && !loadingDrugDropdown) {
      fetchDrugOptions(drugSearchText, drugSearchPage + 1, true);
    }
  };

  const handleDrugInputChange = (rowId, val) => {
    setActiveDrugDropdownRowId(rowId);
    setDrugSearchText(val);
    updateDrugDropdownRect(rowId);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val || !val.trim()) {
      setDrugRows((prev) =>
        prev.map((r) =>
          r.id === rowId
            ? {
              ...r,
              drugName: "",
              itemId: null,
              unit: "",
              batchNo: "",
              stockId: null,
              availableStock: null,
              availableBatches: [],
              loadingBatches: false,
            }
            : r
        )
      );
      setShowDrugDropdown(false);
      setDrugDropdownOptions([]);
      return;
    }

    handleDrugRowChange(rowId, "drugName", val);
    setShowDrugDropdown(true);

    searchTimeoutRef.current = setTimeout(() => {
      setDrugSearchPage(0);
      setDrugSearchHasMore(true);
      fetchDrugOptions(val.trim(), 0, false);
    }, 1000);
  };

  const handleDrugInputFocus = (rowId, currentVal) => {
    setActiveDrugDropdownRowId(rowId);
    setDrugSearchText(currentVal || "");
    updateDrugDropdownRect(rowId);
    if (currentVal && currentVal.trim() && drugDropdownOptions.length > 0) {
      setShowDrugDropdown(true);
    }
  };

  const handleSelectDrugDropdown = (rowId, item) => {
    const autoUnit =
      item.dispUnitName ||
      item.unitAuName ||
      item.unitName ||
      item.itemClassName ||
      "No";
    setDrugRows((prev) =>
      prev.map((r) => {
        if (r.id === rowId) {
          return {
            ...r,
            drugName: item.nomenclature || "",
            itemId: item.itemId,
            unit: autoUnit,
            batchNo: "",
            stockId: null,
            availableStock: null,
            availableBatches: [],
            loadingBatches: Boolean(item.itemId),
          };
        }
        return r;
      })
    );

    setDrugErrors((prev) => ({
      ...prev,
      [`unit_${rowId}`]: "",
    }));

    setShowDrugDropdown(false);
    setActiveDrugDropdownRowId(null);
    setDrugDropdownRect(null);

    if (item.itemId) {
      fetchBatchesForItem(rowId, item.itemId);
    }
  };

  // Helper to extract assigned surgeries from current patient worklist record
  const getPatientSurgeryList = (patient = selectedPatient) => {
    if (!patient) return [];
    const list = [];
    if (Array.isArray(patient.surgeries) && patient.surgeries.length > 0) {
      patient.surgeries.forEach((s) => {
        const id = s.surgeryId || s.id;
        const name = s.surgeryName || s.name;
        if (id && name && !list.some((item) => Number(item.surgeryId) === Number(id))) {
          list.push({ surgeryId: Number(id), surgeryName: name });
        }
      });
    }
    if (list.length === 0) {
      if (patient.surgeryId && patient.surgeryName) {
        list.push({ surgeryId: Number(patient.surgeryId), surgeryName: patient.surgeryName });
      } else if (patient.surgeryName) {
        list.push({
          surgeryId: Number(patient.surgeryId || patient.id || 0),
          surgeryName: patient.surgeryName,
        });
      } else if (patient.surgery) {
        list.push({
          surgeryId: Number(patient.surgeryId || patient.id || 0),
          surgeryName: patient.surgery,
        });
      }
    }
    return list;
  };

  // ----- Drug Templates by Surgery State & Handlers -----
  const [drugTemplates, setDrugTemplates] = useState([]);
  const [loadingDrugTemplates, setLoadingDrugTemplates] = useState(false);
  const [showDrugTemplateModal, setShowDrugTemplateModal] = useState(false);
  const [drugTemplateView, setDrugTemplateView] = useState("list");
  const [drugTemplateFilterSurgeryId, setDrugTemplateFilterSurgeryId] = useState(null);
  const [expandedDrugTemplateId, setExpandedDrugTemplateId] = useState(null);
  const [drugTemplateForm, setDrugTemplateForm] = useState({
    id: null,
    templateName: "",
    surgeryId: null,
    surgeryName: "",
    description: "",
    items: [{ drugName: "", itemId: null, qty: "1", unit: "" }],
  });
  const [templateDrugSearchActiveIdx, setTemplateDrugSearchActiveIdx] = useState(null);
  const [showTemplateDrugDropdown, setShowTemplateDrugDropdown] = useState(false);
  const templateDrugInputRefs = useRef({});
  const [templateDrugDropdownRect, setTemplateDrugDropdownRect] = useState(null);

  const fetchActiveDrugTemplates = async (surgeryId) => {
    if (!surgeryId) return;
    setLoadingDrugTemplates(true);
    try {
      const response = await getRequest(
        `${SURGERY_DRUG_CONSUMABLE_TEMPLATE}/active?surgeryId=${surgeryId}&sectionCode=DRUG`
      );
      const data = response?.response || (Array.isArray(response) ? response : []);
      const templatesList = Array.isArray(data) ? data : (data?.content || []);
      const mapped = templatesList.map((t) => ({
        id: t.templateId,
        templateId: t.templateId,
        surgeryId: t.surgeryId,
        surgeryName: t.surgeryName,
        templateName: t.templateName,
        description: t.description,
        sectionCode: t.sectionCode,
        status: t.status,
        items: (t.items || []).map((it) => ({
          templateDetailId: it.templateDetailId,
          itemId: it.itemId,
          drugName: it.itemName,
          item: it.itemName,
          pvmsNo: it.pvmsNo,
          qty: String(it.plannedQuantity || 1),
          planned: String(it.plannedQuantity || 1),
          unit: it.unitName || "No",
        })),
      }));
      setDrugTemplates(mapped);
    } catch (err) {
      console.error("Error fetching active drug templates:", err);
    } finally {
      setLoadingDrugTemplates(false);
    }
  };

  const openDrugTemplateModal = () => {
    const sList = getPatientSurgeryList();
    const firstSurg = sList[0] || null;
    if (firstSurg) {
      setDrugTemplateFilterSurgeryId(firstSurg.surgeryId);
      fetchActiveDrugTemplates(firstSurg.surgeryId);
    } else {
      setDrugTemplateFilterSurgeryId(null);
      setDrugTemplates([]);
    }
    setDrugTemplateView("list");
    setExpandedDrugTemplateId(null);
    setShowDrugTemplateModal(true);
  };

  const handleNewDrugTemplate = () => {
    const sList = getPatientSurgeryList();
    const currentSurg =
      sList.find((s) => Number(s.surgeryId) === Number(drugTemplateFilterSurgeryId)) ||
      sList[0] ||
      null;
    setDrugTemplateForm({
      id: null,
      templateId: null,
      templateName: "",
      surgeryId: currentSurg?.surgeryId || null,
      surgeryName: currentSurg?.surgeryName || "",
      description: "",
      items: [{ drugName: "", itemId: null, qty: "1", unit: "" }],
    });
    setDrugTemplateView("form");
  };

  const handleEditDrugTemplate = (template) => {
    const sList = getPatientSurgeryList();
    const matchedSurg =
      sList.find(
        (s) =>
          Number(s.surgeryId) === Number(template.surgeryId) ||
          s.surgeryName === template.surgeryName
      ) ||
      sList[0] ||
      null;

    setDrugTemplateForm({
      id: template.id || template.templateId,
      templateId: template.templateId || template.id || null,
      templateName: template.templateName,
      surgeryId: template.surgeryId || matchedSurg?.surgeryId || null,
      surgeryName: template.surgeryName || matchedSurg?.surgeryName || "",
      description: template.description || "",
      items: (template.items || []).map((it) => ({
        drugName: it.drugName || it.itemName || "",
        itemId: it.itemId || null,
        qty: String(it.qty || it.plannedQuantity || "1"),
        unit: it.unit || it.unitName || "",
      })),
    });
    setDrugTemplateView("form");
  };

  const handleDeleteDrugTemplate = (id) => {
    if (window.confirm("Are you sure you want to delete this drug template?")) {
      setDrugTemplates((prev) => prev.filter((t) => t.id !== id && t.templateId !== id));
      showPopup("Drug template deleted successfully.", "success");
    }
  };

  const handleAddTemplateDrugRow = () => {
    setDrugTemplateForm((prev) => ({
      ...prev,
      items: [...prev.items, { drugName: "", itemId: null, qty: "1", unit: "Amp" }],
    }));
  };

  const handleRemoveTemplateDrugRow = (idx) => {
    if (drugTemplateForm.items.length === 1) {
      showPopup("Template must have at least one drug.", "warning");
      return;
    }
    setDrugTemplateForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleTemplateDrugRowChange = (idx, field, value) => {
    setDrugTemplateForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, items: updated };
    });
  };

  const handleTemplateDrugInputChange = (idx, val) => {
    handleTemplateDrugRowChange(idx, "drugName", val);
    setTemplateDrugSearchActiveIdx(idx);
    setDrugSearchText(val);

    const el = templateDrugInputRefs.current[idx];
    if (el) {
      const rect = el.getBoundingClientRect();
      setTemplateDrugDropdownRect({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val || !val.trim()) {
      setShowTemplateDrugDropdown(false);
      setDrugDropdownOptions([]);
      return;
    }

    setShowTemplateDrugDropdown(true);
    searchTimeoutRef.current = setTimeout(() => {
      setDrugSearchPage(0);
      setDrugSearchHasMore(true);
      fetchDrugOptions(val.trim(), 0, false);
    }, 1000);
  };

  const handleSelectTemplateDrug = (idx, item) => {
    const autoUnit = item.dispUnitName || item.unitAuName || item.itemClassName || "";
    setDrugTemplateForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = {
        ...updated[idx],
        drugName: item.nomenclature,
        itemId: item.itemId,
        unit: autoUnit || updated[idx].unit || "Amp",
      };
      return { ...prev, items: updated };
    });
    setShowTemplateDrugDropdown(false);
    setTemplateDrugSearchActiveIdx(null);
    setTemplateDrugDropdownRect(null);
  };

  const handleSaveDrugTemplate = async () => {
    if (!drugTemplateForm.templateName.trim()) {
      showPopup("Please enter template name.", "warning");
      return;
    }
    if (
      drugTemplateForm.items.length === 0 ||
      drugTemplateForm.items.some((it) => !it.drugName || !it.drugName.trim())
    ) {
      showPopup("Please provide medicine name for all rows in template.", "warning");
      return;
    }
    const missingItemId = drugTemplateForm.items.some((it) => !it.itemId);
    if (missingItemId) {
      showPopup(
        "Please select medicines from the search dropdown for all rows so valid item is set.",
        "warning"
      );
      return;
    }

    setSavingDrugTemplate(true);
    try {
      const templateId = drugTemplateForm.templateId || drugTemplateForm.id;
      const payload = {
        ...(templateId ? { templateId: Number(templateId) } : {}),
        surgeryId: Number(drugTemplateForm.surgeryId),
        templateName: drugTemplateForm.templateName.trim(),
        description: drugTemplateForm.description || "",
        items: drugTemplateForm.items.map((it) => ({
          itemId: Number(it.itemId),
          plannedQuantity: Number(it.qty || 1),
        })),
      };

      const res = await postRequest(SURGERY_DRUG_CONSUMABLE_TEMPLATE, payload);
      if (res?.status === 200 || res?.response) {
        showPopup(
          drugTemplateForm.id || drugTemplateForm.templateId
            ? "Drug template updated successfully!"
            : "Drug template created successfully!",
          "success"
        );
        fetchActiveDrugTemplates(drugTemplateForm.surgeryId);
        setDrugTemplateView("list");
      } else {
        showPopup(res?.message || "Failed to save drug template.", "error");
      }
    } catch (err) {
      console.error("Error saving drug template:", err);
      showPopup("Error saving drug template. Please try again.", "error");
    } finally {
      setSavingDrugTemplate(false);
    }
  };

  const handleApplyDrugTemplate = (template) => {
    if (!template || !Array.isArray(template.items) || template.items.length === 0) {
      showPopup("Selected template has no medicines.", "warning");
      return;
    }

    const newRows = template.items.map((it, idx) => ({
      id: Date.now() + idx + Math.floor(Math.random() * 1000),
      drugName: it.drugName || it.itemName || "",
      itemId: it.itemId || null,
      qty: String(it.qty || it.plannedQuantity || "1"),
      unit: it.unit || it.unitName || "Amp",
      batchNo: "",
      stockId: null,
      availableStock: null,
      usedBy: getLoggedInUserName(),
      availableBatches: [],
      loadingBatches: Boolean(it.itemId),
    }));

    setDrugRows((prev) => {
      const isOnlyOneEmptyRow =
        prev.length === 1 && (!prev[0].drugName || !prev[0].drugName.trim());
      if (isOnlyOneEmptyRow) {
        return newRows;
      }
      return [...prev, ...newRows];
    });

    showPopup(
      `Applied template "${template.templateName}" (+${newRows.length} medicines added)!`,
      "success"
    );

    newRows.forEach((r) => {
      if (r.itemId) {
        fetchBatchesForItem(r.id, r.itemId);
      }
    });
  };

  // ----- Consumables Templates by Surgery State & Handlers -----
  const [consumableTemplates, setConsumableTemplates] = useState([]);
  const [loadingConsumableTemplates, setLoadingConsumableTemplates] = useState(false);
  const [showConsumableTemplateModal, setShowConsumableTemplateModal] = useState(false);
  const [consumableTemplateView, setConsumableTemplateView] = useState("list");
  const [consumableTemplateFilterSurgeryId, setConsumableTemplateFilterSurgeryId] = useState(null);
  const [expandedConsumableTemplateId, setExpandedConsumableTemplateId] = useState(null);
  const [consumableTemplateForm, setConsumableTemplateForm] = useState({
    id: null,
    templateName: "",
    surgeryId: null,
    surgeryName: "",
    description: "",
    items: [{ item: "", itemId: null, planned: "1", unit: "" }],
  });
  const [templateConsumableSearchActiveIdx, setTemplateConsumableSearchActiveIdx] = useState(null);
  const [showTemplateConsumableDropdown, setShowTemplateConsumableDropdown] = useState(false);
  const templateConsumableInputRefs = useRef({});
  const [templateConsumableDropdownRect, setTemplateConsumableDropdownRect] = useState(null);

  const fetchActiveConsumableTemplates = async (surgeryId) => {
    if (!surgeryId) return;
    setLoadingConsumableTemplates(true);
    try {
      const response = await getRequest(
        `${SURGERY_DRUG_CONSUMABLE_TEMPLATE}/active?surgeryId=${surgeryId}&sectionCode=NON_DRUG`
      );
      const data = response?.response || (Array.isArray(response) ? response : []);
      const templatesList = Array.isArray(data) ? data : (data?.content || []);
      const mapped = templatesList.map((t) => ({
        id: t.templateId,
        templateId: t.templateId,
        surgeryId: t.surgeryId,
        surgeryName: t.surgeryName,
        templateName: t.templateName,
        description: t.description,
        sectionCode: t.sectionCode,
        status: t.status,
        items: (t.items || []).map((it) => ({
          templateDetailId: it.templateDetailId,
          itemId: it.itemId,
          item: it.itemName,
          drugName: it.itemName,
          pvmsNo: it.pvmsNo,
          planned: String(it.plannedQuantity || 1),
          qty: String(it.plannedQuantity || 1),
          unit: it.unitName || "Nos",
        })),
      }));
      setConsumableTemplates(mapped);
    } catch (err) {
      console.error("Error fetching active consumable templates:", err);
    } finally {
      setLoadingConsumableTemplates(false);
    }
  };

  const openConsumableTemplateModal = () => {
    const sList = getPatientSurgeryList();
    const firstSurg = sList[0] || null;
    if (firstSurg) {
      setConsumableTemplateFilterSurgeryId(firstSurg.surgeryId);
      fetchActiveConsumableTemplates(firstSurg.surgeryId);
    } else {
      setConsumableTemplateFilterSurgeryId(null);
      setConsumableTemplates([]);
    }
    setConsumableTemplateView("list");
    setExpandedConsumableTemplateId(null);
    setShowConsumableTemplateModal(true);
  };

  const handleNewConsumableTemplate = () => {
    const sList = getPatientSurgeryList();
    const currentSurg =
      sList.find((s) => Number(s.surgeryId) === Number(consumableTemplateFilterSurgeryId)) ||
      sList[0] ||
      null;
    setConsumableTemplateForm({
      id: null,
      templateId: null,
      templateName: "",
      surgeryId: currentSurg?.surgeryId || null,
      surgeryName: currentSurg?.surgeryName || "",
      description: "",
      items: [{ item: "", itemId: null, planned: "1", unit: "" }],
    });
    setConsumableTemplateView("form");
  };

  const handleEditConsumableTemplate = (template) => {
    const sList = getPatientSurgeryList();
    const matchedSurg =
      sList.find(
        (s) =>
          Number(s.surgeryId) === Number(template.surgeryId) ||
          s.surgeryName === template.surgeryName
      ) ||
      sList[0] ||
      null;

    setConsumableTemplateForm({
      id: template.id || template.templateId,
      templateId: template.templateId || template.id || null,
      templateName: template.templateName,
      surgeryId: template.surgeryId || matchedSurg?.surgeryId || null,
      surgeryName: template.surgeryName || matchedSurg?.surgeryName || "",
      description: template.description || "",
      items: (template.items || []).map((it) => ({
        item: it.item || it.itemName || "",
        itemId: it.itemId || null,
        planned: String(it.planned || it.plannedQuantity || "1"),
        unit: it.unit || it.unitName || "",
      })),
    });
    setConsumableTemplateView("form");
  };

  const handleDeleteConsumableTemplate = (id) => {
    if (window.confirm("Are you sure you want to delete this consumable template?")) {
      setConsumableTemplates((prev) => prev.filter((t) => t.id !== id && t.templateId !== id));
      showPopup("Consumable template deleted successfully.", "success");
    }
  };

  const handleAddTemplateConsumableRow = () => {
    setConsumableTemplateForm((prev) => ({
      ...prev,
      items: [...prev.items, { item: "", itemId: null, planned: "1", unit: "Nos" }],
    }));
  };

  const handleRemoveTemplateConsumableRow = (idx) => {
    if (consumableTemplateForm.items.length === 1) {
      showPopup("Template must have at least one consumable item.", "warning");
      return;
    }
    setConsumableTemplateForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleTemplateConsumableRowChange = (idx, field, value) => {
    setConsumableTemplateForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, items: updated };
    });
  };

  const handleTemplateConsumableInputChange = (idx, val) => {
    handleTemplateConsumableRowChange(idx, "item", val);
    setTemplateConsumableSearchActiveIdx(idx);
    setConsumableSearchText(val);

    const el = templateConsumableInputRefs.current[idx];
    if (el) {
      const rect = el.getBoundingClientRect();
      setTemplateConsumableDropdownRect({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }

    if (consumableSearchTimeoutRef.current) clearTimeout(consumableSearchTimeoutRef.current);

    if (!val || !val.trim()) {
      setShowTemplateConsumableDropdown(false);
      setConsumableDropdownOptions([]);
      return;
    }

    setShowTemplateConsumableDropdown(true);
    consumableSearchTimeoutRef.current = setTimeout(() => {
      setConsumableSearchPage(0);
      setConsumableSearchHasMore(true);
      fetchConsumableOptions(val.trim(), 0, false);
    }, 1000);
  };

  const handleSelectTemplateConsumable = (idx, item) => {
    const autoUnit = item.unitAuName || item.dispUnitName || item.unitName || item.itemClassName || "Nos";
    setConsumableTemplateForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = {
        ...updated[idx],
        item: item.nomenclature,
        itemId: item.itemId,
        unit: autoUnit,
      };
      return { ...prev, items: updated };
    });
    setShowTemplateConsumableDropdown(false);
    setTemplateConsumableSearchActiveIdx(null);
    setTemplateConsumableDropdownRect(null);
  };

  const handleSaveConsumableTemplate = async () => {
    if (!consumableTemplateForm.templateName.trim()) {
      showPopup("Please enter template name.", "warning");
      return;
    }
    if (
      consumableTemplateForm.items.length === 0 ||
      consumableTemplateForm.items.some((it) => !it.item || !it.item.trim())
    ) {
      showPopup("Please provide item name for all rows in template.", "warning");
      return;
    }
    const missingItemId = consumableTemplateForm.items.some((it) => !it.itemId);
    if (missingItemId) {
      showPopup(
        "Please select consumable items from the search dropdown for all rows so valid item is set.",
        "warning"
      );
      return;
    }

    setSavingConsumableTemplate(true);
    try {
      const templateId = consumableTemplateForm.templateId || consumableTemplateForm.id;
      const payload = {
        ...(templateId ? { templateId: Number(templateId) } : {}),
        surgeryId: Number(consumableTemplateForm.surgeryId),
        templateName: consumableTemplateForm.templateName.trim(),
        description: consumableTemplateForm.description || "",
        items: consumableTemplateForm.items.map((it) => ({
          itemId: Number(it.itemId),
          plannedQuantity: Number(it.planned || 1),
        })),
      };

      const res = await postRequest(SURGERY_DRUG_CONSUMABLE_TEMPLATE, payload);
      if (res?.status === 200 || res?.response) {
        showPopup(
          consumableTemplateForm.id || consumableTemplateForm.templateId
            ? "Consumable template updated successfully!"
            : "Consumable template created successfully!",
          "success"
        );
        fetchActiveConsumableTemplates(consumableTemplateForm.surgeryId);
        setConsumableTemplateView("list");
      } else {
        showPopup(res?.message || "Failed to save consumable template.", "error");
      }
    } catch (err) {
      console.error("Error saving consumable template:", err);
      showPopup("Error saving consumable template. Please try again.", "error");
    } finally {
      setSavingConsumableTemplate(false);
    }
  };

  const handleApplyConsumableTemplate = (template) => {
    if (!template || !Array.isArray(template.items) || template.items.length === 0) {
      showPopup("Selected template has no consumables.", "warning");
      return;
    }

    const newRows = template.items.map((it, idx) => ({
      id: Date.now() + idx + Math.floor(Math.random() * 1000),
      item: it.item || it.itemName || "",
      itemId: it.itemId || null,
      planned: String(it.planned || it.plannedQuantity || "0"),
      used: String(it.planned || it.plannedQuantity || "0"),
      unit: it.unit || it.unitName || "Nos",
      batchNo: "",
      stockId: null,
      availableStock: null,
      availableBatches: [],
      loadingBatches: Boolean(it.itemId),
    }));

    setConsumableRows((prev) => {
      const isOnlyOneEmptyRow =
        prev.length === 1 && (!prev[0].item || !prev[0].item.trim());
      if (isOnlyOneEmptyRow) {
        return newRows;
      }
      return [...prev, ...newRows];
    });

    showPopup(
      `Applied consumable template "${template.templateName}" (+${newRows.length} items added)!`,
      "success"
    );

    newRows.forEach((r) => {
      if (r.itemId) {
        fetchBatchesForConsumable(r.id, r.itemId);
      }
    });
  };

  // ----- Medical Consumables Used -----
  const createEmptyConsumableRow = (id = 1) => ({
    id,
    item: "",
    itemId: null,
    planned: "0",
    used: "",
    unit: "",
    batchNo: "",
    stockId: null,
    availableStock: null,
    availableBatches: [],
    loadingBatches: false,
  });

  const [consumableRows, setConsumableRows] = useState([createEmptyConsumableRow(1)]);
  const [savedConsumablesList, setSavedConsumablesList] = useState([]);
  const [loadingSavedConsumables, setLoadingSavedConsumables] = useState(false);
  const [savedConsumablesPage, setSavedConsumablesPage] = useState(1);
  const [savedConsumablesTotalItems, setSavedConsumablesTotalItems] = useState(0);

  const [consumableDropdownOptions, setConsumableDropdownOptions] = useState([]);
  const [loadingConsumableDropdown, setLoadingConsumableDropdown] = useState(false);
  const [showConsumableDropdown, setShowConsumableDropdown] = useState(false);
  const [activeConsumableDropdownRowId, setActiveConsumableDropdownRowId] = useState(null);
  const [consumableSearchPage, setConsumableSearchPage] = useState(0);
  const [consumableSearchHasMore, setConsumableSearchHasMore] = useState(true);
  const [consumableSearchText, setConsumableSearchText] = useState("");
  const consumableInputRefs = useRef({});
  const [consumableDropdownRect, setConsumableDropdownRect] = useState(null);
  const consumableSearchTimeoutRef = useRef(null);

  const updateConsumableDropdownRect = (rowId) => {
    const el = consumableInputRefs.current[rowId];
    if (el) {
      const rect = el.getBoundingClientRect();
      setConsumableDropdownRect({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  useEffect(() => {
    if (!showConsumableDropdown || !activeConsumableDropdownRowId) return;
    const recalc = () => updateConsumableDropdownRect(activeConsumableDropdownRowId);
    window.addEventListener("scroll", recalc, true);
    window.addEventListener("resize", recalc);
    return () => {
      window.removeEventListener("scroll", recalc, true);
      window.removeEventListener("resize", recalc);
    };
  }, [showConsumableDropdown, activeConsumableDropdownRowId]);

  const fetchConsumableOptions = async (query = "", page = 0, isLoadMore = false) => {
    if (!query || !query.trim()) {
      if (!isLoadMore) setConsumableDropdownOptions([]);
      return;
    }
    if (loadingConsumableDropdown || (!consumableSearchHasMore && isLoadMore)) return;
    setLoadingConsumableDropdown(true);
    try {
      const response = await getRequest(
        `${GET_MEDICAL_CONSUMABLE_ITEMS}?page=${page}&size=10&flag=1&itemName=${encodeURIComponent(query.trim())}`
      );
      const content =
        response?.response?.content ||
        (Array.isArray(response?.response) ? response.response : []) ||
        (Array.isArray(response) ? response : []);

      const isLast =
        response?.response?.last !== undefined
          ? response.response.last
          : content.length < 10;

      setConsumableDropdownOptions((prev) =>
        isLoadMore ? [...prev, ...content] : content
      );
      setConsumableSearchPage(page);
      setConsumableSearchHasMore(!isLast && content.length > 0);
    } catch (err) {
      console.error("Error fetching consumable options:", err);
      if (!isLoadMore) setConsumableDropdownOptions([]);
    } finally {
      setLoadingConsumableDropdown(false);
    }
  };

  const handleConsumableDropdownScroll = (e) => {
    const bottom =
      e.target.scrollHeight - e.target.scrollTop <= e.target.clientHeight + 20;
    if (bottom && consumableSearchHasMore && !loadingConsumableDropdown) {
      fetchConsumableOptions(consumableSearchText, consumableSearchPage + 1, true);
    }
  };

  const handleConsumableInputChange = (rowId, val) => {
    setActiveConsumableDropdownRowId(rowId);
    setConsumableSearchText(val);
    updateConsumableDropdownRect(rowId);

    if (consumableSearchTimeoutRef.current) clearTimeout(consumableSearchTimeoutRef.current);

    if (!val || !val.trim()) {
      setConsumableRows((prev) =>
        prev.map((r) =>
          r.id === rowId
            ? {
              ...r,
              item: "",
              itemId: null,
              unit: "",
              batchNo: "",
              stockId: null,
              availableStock: null,
              availableBatches: [],
              loadingBatches: false,
            }
            : r
        )
      );
      setShowConsumableDropdown(false);
      setConsumableDropdownOptions([]);
      return;
    }

    handleConsumableRowChange(rowId, "item", val);
    setShowConsumableDropdown(true);

    consumableSearchTimeoutRef.current = setTimeout(() => {
      setConsumableSearchPage(0);
      setConsumableSearchHasMore(true);
      fetchConsumableOptions(val.trim(), 0, false);
    }, 1000);
  };

  const handleConsumableInputFocus = (rowId, currentVal) => {
    setActiveConsumableDropdownRowId(rowId);
    setConsumableSearchText(currentVal || "");
    updateConsumableDropdownRect(rowId);
    if (currentVal && currentVal.trim() && consumableDropdownOptions.length > 0) {
      setShowConsumableDropdown(true);
    }
  };

  const handleSelectConsumableDropdown = (rowId, item) => {
    const autoUnit = item.unitAuName || item.dispUnitName || item.unitName || item.itemClassName || "Nos";
    setConsumableRows((prev) =>
      prev.map((r) => {
        if (r.id === rowId) {
          return {
            ...r,
            item: item.nomenclature || "",
            itemId: item.itemId,
            unit: autoUnit,
            batchNo: "",
            stockId: null,
            availableStock: null,
            availableBatches: [],
            loadingBatches: Boolean(item.itemId),
          };
        }
        return r;
      })
    );

    setShowConsumableDropdown(false);
    setActiveConsumableDropdownRowId(null);
    setConsumableDropdownRect(null);

    if (item.itemId) {
      fetchBatchesForConsumable(rowId, item.itemId);
    }
  };

  const fetchBatchesForConsumable = async (rowId, itemId) => {
    if (!itemId) return;
    const { hospitalId, departmentId } = getHospitalAndDepartmentId();
    setConsumableRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, loadingBatches: true } : r))
    );
    try {
      const response = await getRequest(
        `${GET_ITEM_BATCHES}/${itemId}?hospitalId=${hospitalId}&departmentId=${departmentId}`
      );
      const batches = Array.isArray(response?.response)
        ? response.response
        : Array.isArray(response?.response?.content)
          ? response.response.content
          : [];

      setConsumableRows((prev) =>
        prev.map((r) => {
          if (r.id === rowId) {
            const firstBatch = batches.length > 0 ? batches[0] : null;
            return {
              ...r,
              availableBatches: batches,
              loadingBatches: false,
              batchNo: firstBatch ? firstBatch.batchName : (r.batchNo || ""),
              stockId: firstBatch ? firstBatch.stockId : null,
              availableStock: firstBatch
                ? (firstBatch.availableStock ?? firstBatch.batchStock ?? null)
                : null,
            };
          }
          return r;
        })
      );
    } catch (err) {
      console.error("Error fetching consumable batches:", err);
      setConsumableRows((prev) =>
        prev.map((r) =>
          r.id === rowId ? { ...r, availableBatches: [], loadingBatches: false } : r
        )
      );
    }
  };

  const handleAddConsumableRow = () => {
    setConsumableRows((prev) => [
      ...prev,
      createEmptyConsumableRow(prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1),
    ]);
  };

  const handleRemoveConsumableRow = (id) => {
    setConsumableRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleConsumableRowChange = (id, field, value) => {
    setConsumableRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  // ----- Implants -----
  const [implantRows, setImplantRows] = useState([
    { id: 1, implantName: "", sizeSpec: "", qty: "", batchLotNo: "", usedBy: "" },
  ]);

  const handleAddImplantRow = () => {
    setImplantRows((prev) => [
      ...prev,
      { id: prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1, implantName: "", sizeSpec: "", qty: "", batchLotNo: "", usedBy: "" },
    ]);
  };

  const handleRemoveImplantRow = (id) => {
    setImplantRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleImplantRowChange = (id, field, value) => {
    setImplantRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  // ----- Operative Details -----
  const [operativeDetails, setOperativeDetails] = useState({
    otSurgeryDetailId: null,
    procedurePerformed: "",
    surgicalFindings: "",
    estimatedBloodLoss: "",
    surgeryStartTime: "",
    surgeryEndTime: "",
    additionalNotes: "",
    primarySurgeon: "",
    primarySurgeonId: null,
    assistantSurgeon: "",
    assistantSurgeonId: null,
    preOpDiagnosis: "",
    postOpDiagnosis: "",
    operativeNotes: "",
    drainPlaced: "No",
    complication: "No",
    complicationRemarks: "",
    specimenCollected: "No",
    postOperativeNotes: "",
    postOperativeInstructions: "",
  });

  const validateOperativeField = (field, value, currentOperative = operativeDetails) => {
    switch (field) {
      case "primarySurgeon":
        if (!value || !value.trim()) return "Primary Surgeon is required";
        return "";
      case "surgeryEndTime":
        if (
          value &&
          currentOperative.surgeryStartTime &&
          new Date(value) < new Date(currentOperative.surgeryStartTime)
        ) {
          return "Surgery End Time cannot be earlier than Start Time";
        }
        return "";
      case "estimatedBloodLoss":
        if (value !== "" && (isNaN(Number(value)) || Number(value) < 0)) {
          return "Must be a valid non-negative number";
        }
        return "";
      default:
        return "";
    }
  };

  const handleOperativeChange = (field, value) => {
    if (field === "estimatedBloodLoss") {
      if (value !== "" && !/^\d{0,6}$/.test(value)) return;
    }
    const updated = { ...operativeDetails, [field]: value };
    if (field === "complication" && value === "No") {
      updated.complicationRemarks = "";
    }
    setOperativeDetails(updated);

    if (operativeErrors[field]) {
      const err = validateOperativeField(field, value, updated);
      setOperativeErrors((prev) => ({ ...prev, [field]: err }));
    }
    if (field === "surgeryStartTime" && operativeErrors.surgeryEndTime) {
      const err = validateOperativeField("surgeryEndTime", updated.surgeryEndTime, updated);
      setOperativeErrors((prev) => ({ ...prev, surgeryEndTime: err }));
    }
  };

  const handleOperativeBlur = (field) => {
    const err = validateOperativeField(field, operativeDetails[field], operativeDetails);
    setOperativeErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAllOperative = (isDraft = false) => {
    const newErrors = {};
    let isValid = true;
    const fieldsToValidate = isDraft
      ? ["surgeryEndTime", "estimatedBloodLoss"]
      : ["primarySurgeon", "surgeryEndTime", "estimatedBloodLoss"];
    fieldsToValidate.forEach((f) => {
      const err = validateOperativeField(f, operativeDetails[f], operativeDetails);
      if (err) {
        newErrors[f] = err;
        isValid = false;
      }
    });
    setOperativeErrors(newErrors);
    return isValid;
  };

  const validateAllDrugs = () => {
    let isValid = true;
    const errors = {};
    drugRows.forEach((row) => {
      if (row.drugName && row.drugName.trim()) {
        if (!row.qty || isNaN(Number(row.qty)) || Number(row.qty) <= 0) {
          errors[`qty_${row.id}`] = "Valid qty required";
          isValid = false;
        }
        if (!row.unit) {
          errors[`unit_${row.id}`] = "Unit required";
          isValid = false;
        }
      }
    });
    setDrugErrors(errors);
    return isValid;
  };

  const validateAllConsumables = () => {
    let isValid = true;
    const errors = {};
    consumableRows.forEach((row) => {
      if ((row.item && row.item.trim()) || row.itemId) {
        if (!row.used || isNaN(Number(row.used)) || Number(row.used) <= 0) {
          errors[`used_${row.id}`] = "Valid qty required";
          isValid = false;
        }
      }
    });
    setConsumableErrors(errors);
    return isValid;
  };

  // ----- Specimen -----
  const [specimenRows, setSpecimenRows] = useState([
    { id: 1, specimenName: "", type: "", container: "", sentToLab: "No", remarks: "" },
  ]);

  const handleAddSpecimenRow = () => {
    setSpecimenRows((prev) => [
      ...prev,
      { id: prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1, specimenName: "", type: "", container: "", sentToLab: "No", remarks: "" },
    ]);
  };

  const handleRemoveSpecimenRow = (id) => {
    setSpecimenRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleSpecimenRowChange = (id, field, value) => {
    setSpecimenRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  // ----- Complications -----
  const [complications, setComplications] = useState({
    anyComplications: "No",
    description: "",
    severity: "",
    actionTaken: "",
  });

  const handleComplicationsChange = (field, value) => {
    setComplications((prev) => ({ ...prev, [field]: value }));
  };

  // ----- Sign-Out -----
  const [signOut, setSignOut] = useState({
    procedureConfirmed: "Yes",
    instrumentCountConfirmed: "Yes",
    spongeCountConfirmed: "Yes",
    specimenLabeled: "Yes",
    equipmentIssues: "No",
    equipmentIssuesNotes: "",
    recoveryConcernsReviewed: "No",
    keyConcernsForRecovery: "",
    signoutRemarks: "",
    additionalSurgeryRemark: "",
  });
  const [signOutMeta, setSignOutMeta] = useState({
    checklistStatus: "",
    signoutVerifiedBy: null,
    signoutVerifiedDatetime: null,
    finalizedBy: null,
    finalizedDatetime: null,
    status: "",
  });
  const [initialSignOutChecklistAnswers, setInitialSignOutChecklistAnswers] = useState({});

  const applySignOutResponse = (signoutData, { replaceAll = true } = {}) => {
    if (!signoutData || typeof signoutData !== "object") return;
    if (Array.isArray(signoutData.items)) {
      const answersMap = {};
      signoutData.items.forEach((item) => {
        if (
          item?.checklistId !== undefined &&
          item?.checklistId !== null &&
          item?.verificationStatus
        ) {
          answersMap[item.checklistId] = String(item.verificationStatus).toUpperCase();
        }
      });
      if (replaceAll) {
        setSignOutChecklistAnswers(answersMap);
        setInitialSignOutChecklistAnswers(answersMap);
      } else {
        setSignOutChecklistAnswers((prev) => ({ ...prev, ...answersMap }));
        setInitialSignOutChecklistAnswers((prev) => ({ ...prev, ...answersMap }));
      }
    }
    setSignOut((prev) => ({
      ...prev,
      signoutRemarks: signoutData.signoutRemarks ?? prev.signoutRemarks ?? "",
      additionalSurgeryRemark:
        signoutData.additionalSurgeryRemark ?? prev.additionalSurgeryRemark ?? "",
    }));
    const savedAdditionalList = Array.isArray(signoutData.additionalSurgeries)
      ? signoutData.additionalSurgeries
      : Array.isArray(signoutData.additionalSurgeryDetails)
        ? signoutData.additionalSurgeryDetails
        : null;
    if (savedAdditionalList && replaceAll) {
      setAdditionalSurgeries(
        savedAdditionalList.map((item) => ({
          surgeryId: item.surgeryId,
          surgeryCode: item.surgeryCode || "",
          surgeryName: item.surgeryName || "-",
          surgeryTypeId: item.surgeryTypeId ?? null,
          surgeryTypeName: item.surgeryTypeName || "-",
          surgeryLevel: item.surgeryLevel || "-",
          amount: Number(item.amount ?? item.surgeryPrice ?? 0) || 0,
        }))
      );
    }
    setSignOutMeta({
      checklistStatus: signoutData.checklistStatus || "",
      signoutVerifiedBy: signoutData.signoutVerifiedBy || null,
      signoutVerifiedDatetime: signoutData.signoutVerifiedDatetime || null,
      finalizedBy: signoutData.finalizedBy || null,
      finalizedDatetime: signoutData.finalizedDatetime || null,
      status: signoutData.status || "",
    });
  };

  const handleSignOutChange = (field, value) => {
    setSignOut((prev) => ({ ...prev, [field]: value }));
  };

  const handleSignOutChecklistAnswerChange = (checklistId, value) => {
    setSignOutChecklistAnswers((prev) => ({
      ...prev,
      [checklistId]: value,
    }));
  };

  // ==================== VIEW SWITCHING ====================
  const activeExecutionRequestRef = useRef(0);
  const teamMembersRef = useRef([]);

  const mapSurgeryDetailToOperativeState = (
    prev,
    detail = null,
    { rawTeamMembers = [], parsedTeam = null, savedExecution = null, resetAssistant = false } = {}
  ) => {
    const resolvedPrimarySurgeonName =
      resolveTeamMemberNameById(rawTeamMembers, detail?.primarySurgeonId) ||
      detail?.primarySurgeonName ||
      parsedTeam?.primarySurgeon;
    const resolvedAssistantSurgeonName =
      resolveTeamMemberNameById(rawTeamMembers, detail?.assistantSurgeonId) ||
      detail?.assistantSurgeonName ||
      parsedTeam?.assistantSurgeon;

    const mappedComplication = detail?.complication
      ? fromYesNoFlag(detail.complication, "No")
      : prev.complication;

    return {
      ...prev,
      otSurgeryDetailId: detail?.otSurgeryDetailId ?? prev.otSurgeryDetailId ?? null,
      primarySurgeon: resolvedPrimarySurgeonName || prev.primarySurgeon || "",
      primarySurgeonId:
        detail?.primarySurgeonId ?? parsedTeam?.primarySurgeonId ?? prev.primarySurgeonId ?? null,
      assistantSurgeon:
        resolvedAssistantSurgeonName || (resetAssistant ? "" : prev.assistantSurgeon) || "",
      assistantSurgeonId:
        detail?.assistantSurgeonId ??
        parsedTeam?.assistantSurgeonId ??
        prev.assistantSurgeonId ??
        null,
      surgeryStartTime: detail?.surgeryStartDatetime
        ? toDateTimeLocal(detail.surgeryStartDatetime)
        : savedExecution?.surgeryStartDatetime
          ? toDateTimeLocal(savedExecution.surgeryStartDatetime)
          : prev.surgeryStartTime,
      surgeryEndTime: detail?.surgeryEndDatetime
        ? toDateTimeLocal(detail.surgeryEndDatetime)
        : savedExecution?.surgeryEndDatetime
          ? toDateTimeLocal(savedExecution.surgeryEndDatetime)
          : prev.surgeryEndTime,
      preOpDiagnosis: detail?.preOpDiagnosis ?? prev.preOpDiagnosis,
      postOpDiagnosis: detail?.postOpDiagnosis ?? prev.postOpDiagnosis,
      procedurePerformed: detail?.procedurePerformed ?? prev.procedurePerformed,
      surgicalFindings: detail?.operativeFindings ?? prev.surgicalFindings,
      operativeNotes: detail?.operativeNotes ?? prev.operativeNotes,
      estimatedBloodLoss:
        detail?.estimatedBloodLossMl !== undefined &&
        detail?.estimatedBloodLossMl !== null
          ? String(detail.estimatedBloodLossMl)
          : prev.estimatedBloodLoss,
      drainPlaced: detail?.drainPlaced
        ? fromYesNoFlag(detail.drainPlaced, "No")
        : prev.drainPlaced,
      complication: mappedComplication,
      complicationRemarks:
        detail?.complicationRemarks ??
        (mappedComplication === "No" ? "" : prev.complicationRemarks),
      specimenCollected: detail?.specimenCollected
        ? fromYesNoFlag(detail.specimenCollected, "No")
        : prev.specimenCollected,
      postOperativeNotes: detail?.postOperativeNotes ?? prev.postOperativeNotes,
      postOperativeInstructions:
        detail?.postOperativeInstructions ?? prev.postOperativeInstructions,
      additionalNotes: savedExecution?.remarks ?? prev.additionalNotes,
    };
  };

  const parseTeamMembers = (teamMembers = [], patient = null) => {
    let primarySurgeon = "";
    let primarySurgeonId = null;
    let assistantSurgeon = "";
    let assistantSurgeonId = null;
    let anaesthetist = "";
    let anaesthetistId = null;
    let assistantAnaesthetist = "";
    let assistantAnaesthetistId = null;

    teamMembers.forEach((member) => {
      const role = String(member.roleName || "").trim().toLowerCase();
      const roleId = Number(member.otTeamRoleId);
      const name = member.userFullName || member.userName || member.name || "";
      const uid = member.userId || member.id || null;

      if (
        roleId === 1 ||
        role === "primary surgeon" ||
        (role.includes("primary") && role.includes("surgeon")) ||
        member.isPrimary === "Y"
      ) {
        primarySurgeon = name;
        if (!primarySurgeonId && uid) primarySurgeonId = uid;
      } else if (
        roleId === 2 ||
        role === "assistant surgeon" ||
        (role.includes("assistant") && role.includes("surgeon"))
      ) {
        assistantSurgeon = assistantSurgeon ? `${assistantSurgeon}, ${name}` : name;
        if (!assistantSurgeonId && uid) assistantSurgeonId = uid;
      } else if (
        roleId === 4 ||
        role === "assistant anaesthetist" ||
        role === "assistant anesthetist" ||
        (role.includes("assistant") && (role.includes("anaesthet") || role.includes("anesthet")))
      ) {
        assistantAnaesthetist = assistantAnaesthetist ? `${assistantAnaesthetist}, ${name}` : name;
        if (!assistantAnaesthetistId && uid) assistantAnaesthetistId = uid;
      } else if (
        roleId === 3 ||
        role === "anaesthetist" ||
        role === "anesthetist" ||
        ((role.includes("anaesthet") || role.includes("anesthet")) && !role.includes("assistant"))
      ) {
        anaesthetist = anaesthetist ? `${anaesthetist}, ${name}` : name;
        if (!anaesthetistId && uid) anaesthetistId = uid;
      }
    });

    if (!primarySurgeon && patient?.surgeon && patient?.surgeon !== "-") {
      primarySurgeon = patient.surgeon;
    }

    return {
      primarySurgeon,
      primarySurgeonId,
      assistantSurgeon,
      assistantSurgeonId,
      anaesthetist,
      anaesthetistId,
      assistantAnaesthetist,
      assistantAnaesthetistId,
    };
  };

  const resolveTeamMemberNameById = (teamMembers = [], userId) => {
    if (!userId || !Array.isArray(teamMembers)) return "";
    const match = teamMembers.find(
      (m) => Number(m.userId || m.id) === Number(userId)
    );
    return match ? (match.userFullName || match.userName || match.name || "") : "";
  };

  const loadExecutionDetails = async (otBookingId, patient) => {
    const requestId = ++activeExecutionRequestRef.current;

    if (!otBookingId) {
      setOperativeDetails((prev) => ({
        ...prev,
        primarySurgeon:
          patient?.surgeon && patient?.surgeon !== "-" ? patient.surgeon : "",
        assistantSurgeon: "",
      }));
      return;
    }

    if (setLoading) setLoading(true);
    try {
      const [
        teamResult,
        surgeryAnaesthesiaResult,
        surgeryDetailResult,
        pacResult,
        surgerySignOutResult,
      ] = await Promise.allSettled([
        getRequest(`${OT_TEAM_MEMBER}?otBookingId=${otBookingId}`),
        getRequest(`${SURGERY_ANAESTHESIA}/${otBookingId}`),
        getRequest(`${SURGERY_DETAIL}/${otBookingId}`),
        getRequest(`${PAC_ASSESSMENT_BY_BOOKING}/${otBookingId}`),
        getRequest(`${SURGERY_SIGNOUT}/${otBookingId}`),
      ]);

      if (activeExecutionRequestRef.current !== requestId) return;

      let rawTeamMembers = [];
      if (teamResult.status === "fulfilled" && teamResult.value?.response) {
        const resp = teamResult.value.response;
        if (Array.isArray(resp.teamMembers)) {
          rawTeamMembers = resp.teamMembers;
        } else if (Array.isArray(resp)) {
          rawTeamMembers = resp;
        }
      } else if (teamResult.status === "rejected") {
        console.error("Error fetching OT team members:", teamResult.reason);
      }
      const parsedTeam = parseTeamMembers(rawTeamMembers, patient);
      teamMembersRef.current = rawTeamMembers;

      let savedExecution = null;
      let savedAnaesthesia = null;
      if (surgeryAnaesthesiaResult.status === "fulfilled" && surgeryAnaesthesiaResult.value?.response) {
        const respData = surgeryAnaesthesiaResult.value.response;
        savedExecution = respData.execution || null;
        savedAnaesthesia = respData.anaesthesia || null;
      } else if (
        surgeryAnaesthesiaResult.status === "rejected" &&
        surgeryAnaesthesiaResult.reason?.status !== 404
      ) {
        console.error("Error fetching surgery anaesthesia:", surgeryAnaesthesiaResult.reason);
      }

      let savedDetail = null;
      if (surgeryDetailResult.status === "fulfilled" && surgeryDetailResult.value?.response) {
        savedDetail = surgeryDetailResult.value.response;
      } else if (
        surgeryDetailResult.status === "rejected" &&
        surgeryDetailResult.reason?.status !== 404
      ) {
        console.error("Error fetching surgery detail:", surgeryDetailResult.reason);
      }

      let pacAssessment = null;
      if (pacResult.status === "fulfilled" && pacResult.value?.response) {
        pacAssessment = pacResult.value.response.assessment || pacResult.value.response;
      } else if (pacResult.status === "rejected") {
        console.error("Error fetching PAC assessment for booking:", pacResult.reason);
      }

      let savedSignOut = null;
      if (
        surgerySignOutResult.status === "fulfilled" &&
        surgerySignOutResult.value?.response
      ) {
        savedSignOut = surgerySignOutResult.value.response;
      } else if (
        surgerySignOutResult.status === "rejected" &&
        surgerySignOutResult.reason?.status !== 404
      ) {
        console.error("Error fetching surgery signout:", surgerySignOutResult.reason);
      }

      if ((savedExecution && typeof savedExecution === "object") || (savedDetail && typeof savedDetail === "object")) {
        const execId = savedExecution?.otSurgeryExecutionId ?? savedDetail?.otSurgeryExecutionId;
        const execStatus = isExecutionCompletedOrSubmitted(savedDetail?.executionStatus)
          ? savedDetail.executionStatus
          : isExecutionCompletedOrSubmitted(savedExecution?.executionStatus)
            ? savedExecution.executionStatus
            : savedDetail?.executionStatus || savedExecution?.executionStatus;
        if (execId !== undefined || execStatus) {
          setSelectedPatient((prev) =>
            prev
              ? {
                  ...prev,
                  otSurgeryExecutionId: execId ?? prev.otSurgeryExecutionId,
                  otBookingRequestDtId:
                    savedExecution?.otBookingRequestDtId || prev.otBookingRequestDtId,
                  executionStatus: execStatus || prev.executionStatus,
                  status: execStatus || prev.status,
                  worklistStatus: prev.worklistStatus ?? savedExecution?.status ?? null,
                  bedId: prev.bedId ?? savedExecution?.bedId ?? null,
                }
              : prev
          );
        }
      }

      if (savedExecution && typeof savedExecution === "object") {
        setSignOut((prev) => ({
          ...prev,
          procedureConfirmed: savedExecution.procedureConfirmed
            ? fromYesNoFlag(savedExecution.procedureConfirmed, prev.procedureConfirmed)
            : prev.procedureConfirmed,
          instrumentCountConfirmed: savedExecution.instrumentCountCorrect
            ? fromYesNoFlag(savedExecution.instrumentCountCorrect, prev.instrumentCountConfirmed)
            : prev.instrumentCountConfirmed,
          specimenLabeled: savedExecution.specimenLabelVerified
            ? fromYesNoFlag(savedExecution.specimenLabelVerified, prev.specimenLabeled)
            : prev.specimenLabeled,
          equipmentIssues: savedExecution.equipmentIssuesReviewed
            ? fromYesNoFlag(savedExecution.equipmentIssuesReviewed, prev.equipmentIssues)
            : prev.equipmentIssues,
          recoveryConcernsReviewed: savedExecution.recoveryConcernsReviewed
            ? fromYesNoFlag(savedExecution.recoveryConcernsReviewed, prev.recoveryConcernsReviewed)
            : prev.recoveryConcernsReviewed,
          equipmentIssuesNotes:
            savedExecution.signoutRemarks ?? prev.equipmentIssuesNotes,
          signoutRemarks:
            savedExecution.signoutRemarks ?? prev.signoutRemarks ?? "",
        }));
      }

      if (savedSignOut) {
        applySignOutResponse(savedSignOut);
      }

      setOperativeDetails((prev) =>
        mapSurgeryDetailToOperativeState(prev, savedDetail, {
          rawTeamMembers,
          parsedTeam,
          savedExecution,
          resetAssistant: true,
        })
      );
      if (
        savedDetail &&
        typeof savedDetail === "object" &&
        (savedDetail.otSurgeryDetailId ||
          savedDetail.procedurePerformed ||
          savedDetail.primarySurgeonId)
      ) {
        setIsOperativeSaved(true);
      }

      if (savedAnaesthesia && typeof savedAnaesthesia === "object") {
        if (
          savedAnaesthesia.otSurgeryAnaesthesiaId ||
          savedAnaesthesia.anaesthesiaTypeId ||
          savedAnaesthesia.anaesthetistId
        ) {
          setIsAnaesthesiaSaved(true);
        }
        const typeIdStr =
          savedAnaesthesia.anaesthesiaTypeId !== undefined &&
            savedAnaesthesia.anaesthesiaTypeId !== null
            ? String(savedAnaesthesia.anaesthesiaTypeId)
            : "";
        const matchedType = anaesthesiaTypes.find(
          (item) => String(item.anaesthesiaTypeId) === typeIdStr
        );

        const gradeIdStr =
          savedAnaesthesia.asaGradeId !== undefined && savedAnaesthesia.asaGradeId !== null
            ? String(savedAnaesthesia.asaGradeId)
            : "";
        const matchedGrade = asaGrades.find(
          (grade) => String(grade.gradeId) === gradeIdStr
        );

        const resolvedAnaesthetistId =
          savedAnaesthesia.anaesthetistId ?? parsedTeam.anaesthetistId ?? null;
        const resolvedAnaesthetistName =
          resolveTeamMemberNameById(rawTeamMembers, savedAnaesthesia.anaesthetistId) ||
          savedAnaesthesia.anaesthetistName ||
          parsedTeam.anaesthetist ||
          "";

        const resolvedAssistantId =
          savedAnaesthesia.assistantAnaesthetistId ??
          parsedTeam.assistantAnaesthetistId ??
          null;
        const resolvedAssistantName =
          resolveTeamMemberNameById(
            rawTeamMembers,
            savedAnaesthesia.assistantAnaesthetistId
          ) ||
          savedAnaesthesia.assistantAnaesthetistName ||
          parsedTeam.assistantAnaesthetist ||
          "";

        setAnaesthesia((prev) => ({
          ...prev,
          anaesthesiaTypeId: typeIdStr,
          anaesthesiaType:
            matchedType?.anaesthesiaTypeName ||
            savedAnaesthesia.anaesthesiaTypeName ||
            "",
          anaesthesiaTypePrice:
            savedAnaesthesia.anaesthesiaTypePrice !== undefined &&
            savedAnaesthesia.anaesthesiaTypePrice !== null
              ? Number(savedAnaesthesia.anaesthesiaTypePrice) || 0
              : Number(
                  matchedType?.anaesthesiaTypePrice ??
                    matchedType?.price ??
                    matchedType?.charge ??
                    0
                ) || 0,
          anaesthetist: resolvedAnaesthetistName,
          anaesthetistId: resolvedAnaesthetistId,
          assistantAnaesthetist: resolvedAssistantName,
          assistantAnaesthetistId: resolvedAssistantId,
          anaesthesiaStart: savedAnaesthesia.anaesthesiaStartDatetime
            ? toDateTimeLocal(savedAnaesthesia.anaesthesiaStartDatetime)
            : prev.anaesthesiaStart,
          anaesthesiaEnd: savedAnaesthesia.anaesthesiaEndDatetime
            ? toDateTimeLocal(savedAnaesthesia.anaesthesiaEndDatetime)
            : "",
          airwayManagement: savedAnaesthesia.airwayManagement ?? "",
          asaGradeId: gradeIdStr,
          asaGrade:
            matchedGrade?.gradeName ||
            matchedGrade?.gradeCode ||
            savedAnaesthesia.asaGradeName ||
            "",
          preInductionBP: savedAnaesthesia.preInductionBp ?? "",
          preInductionPulse:
            savedAnaesthesia.preInductionPulse !== undefined &&
              savedAnaesthesia.preInductionPulse !== null
              ? String(savedAnaesthesia.preInductionPulse)
              : "",
          preInductionSpO2:
            savedAnaesthesia.preInductionSpo2 !== undefined &&
              savedAnaesthesia.preInductionSpo2 !== null
              ? String(savedAnaesthesia.preInductionSpo2)
              : "",
          anaesthesiaNotes: savedAnaesthesia.anaesthesiaNotes ?? "",
          complication: fromYesNoFlag(savedAnaesthesia.complication, "No"),
          complicationDetails: savedAnaesthesia.complicationRemarks ?? "",
        }));
      } else {
        let pacBp = "";
        if (pacAssessment && typeof pacAssessment === "object") {
          if (pacAssessment.bpSystolic && pacAssessment.bpDiastolic) {
            pacBp = `${pacAssessment.bpSystolic}/${pacAssessment.bpDiastolic}`;
          } else if (pacAssessment.bpSystolic) {
            pacBp = String(pacAssessment.bpSystolic);
          } else if (pacAssessment.bpDiastolic) {
            pacBp = String(pacAssessment.bpDiastolic);
          }
        }

        setAnaesthesia((prev) => ({
          ...prev,
          anaesthetist: parsedTeam.anaesthetist || "",
          anaesthetistId:
            parsedTeam.anaesthetistId ||
            pacAssessment?.anaesthetistId ||
            prev.anaesthetistId ||
            null,
          assistantAnaesthetist: parsedTeam.assistantAnaesthetist || "",
          assistantAnaesthetistId:
            parsedTeam.assistantAnaesthetistId || prev.assistantAnaesthetistId || null,
          preInductionBP: pacBp || prev.preInductionBP,
          preInductionPulse:
            pacAssessment?.pulse !== undefined && pacAssessment?.pulse !== null
              ? String(pacAssessment.pulse)
              : prev.preInductionPulse,
          preInductionSpO2:
            pacAssessment?.spo2 !== undefined && pacAssessment?.spo2 !== null
              ? String(pacAssessment.spo2)
              : prev.preInductionSpO2,
          asaGradeId:
            pacAssessment?.asaGradeId !== undefined && pacAssessment?.asaGradeId !== null
              ? String(pacAssessment.asaGradeId)
              : prev.asaGradeId,
          anaesthesiaTypeId:
            pacAssessment?.anaesthesiaTypeId && !prev.anaesthesiaTypeId
              ? String(pacAssessment.anaesthesiaTypeId)
              : prev.anaesthesiaTypeId,
        }));
      }
    } finally {
      if (activeExecutionRequestRef.current === requestId && setLoading) {
        setLoading(false);
      }
    }
  };

    const fetchPaginatedSurgeryList = async (
      endpoint,
      otBookingId,
      page,
      { setList, setTotal, setPage, setLoadingList, errorLabel }
    ) => {
      const requestId = activeExecutionRequestRef.current;
      const bookingId = Number(otBookingId || selectedPatient?.otBookingId || selectedPatient?.id) || 0;
      if (!bookingId) {
        setList([]);
        setTotal(0);
        setPage(1);
        return;
      }

      setLoadingList(true);
      try {
        const res = await getRequest(
            `${endpoint}?otBookingId=${bookingId}&page=${page}&size=${DEFAULT_ITEMS_PER_PAGE}`
        );
        if (activeExecutionRequestRef.current !== requestId) return;

        const respData = res?.response;
        const content = Array.isArray(respData?.content)
          ? respData.content
          : Array.isArray(respData)
            ? respData
            : [];
        const total =
          respData?.totalElements !== undefined ? respData.totalElements : content.length;

        setList(content);
        setTotal(total);
        setPage(page + 1);
      } catch (error) {
        if (activeExecutionRequestRef.current !== requestId) return;
        if (error?.status !== 404) {
          console.error(`Error fetching ${errorLabel}:`, error);
        }
        setList([]);
        setTotal(0);
      } finally {
        if (activeExecutionRequestRef.current === requestId) {
          setLoadingList(false);
        }
      }
    };

    const fetchSurgeryDrugs = (otBookingId, page = 0) =>
      fetchPaginatedSurgeryList(SURGERY_DRUG, otBookingId, page, {
        setList: setSavedDrugsList,
        setTotal: setSavedDrugsTotalItems,
        setPage: setSavedDrugsPage,
        setLoadingList: setLoadingSavedDrugs,
        errorLabel: "surgery drugs list",
      });

    const handleSavedDrugsPageChange = (page) => {
      const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
      setSavedDrugsPage(page);
      fetchSurgeryDrugs(bookingId, page - 1);
    };

    const fetchSurgeryConsumables = (otBookingId, page = 0) =>
      fetchPaginatedSurgeryList(SURGERY_CONSUMABLE, otBookingId, page, {
        setList: setSavedConsumablesList,
        setTotal: setSavedConsumablesTotalItems,
        setPage: setSavedConsumablesPage,
        setLoadingList: setLoadingSavedConsumables,
        errorLabel: "surgery consumables list",
      });

    const handleSavedConsumablesPageChange = (page) => {
      const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
      setSavedConsumablesPage(page);
      fetchSurgeryConsumables(bookingId, page - 1);
    };

    const isExecutionCompletedOrSubmitted = (statusValue) => {
      const normalized = String(statusValue || "")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "_");
      return (
        normalized === "COMPLETED" ||
        normalized === "SUBMITTED" ||
        normalized === "DONE" ||
        normalized.includes("COMPLETED") ||
        normalized.includes("SUBMITTED")
      );
    };

    const isSelectedPatientPacPending = Boolean(
      selectedPatient &&
      (selectedPatient?.isPacPending ??
        (String(selectedPatient?.pacRequired || "").trim().toUpperCase() === "Y" &&
          String(selectedPatient?.pacDone || "").trim().toUpperCase() !== "Y"))
    );

    const isSelectedPatientExecutionCompleted = Boolean(
      selectedPatient &&
      isExecutionCompletedOrSubmitted(
        selectedPatient?.executionStatus || selectedPatient?.status
      )
    );

    const getExecutionLockWarning = () => {
      if (isSelectedPatientPacPending) {
        return "PAC Clearance is pending for this patient. Data cannot be saved.";
      }
      if (isSelectedPatientExecutionCompleted) {
        return "Surgery execution is already submitted/completed. Data cannot be modified.";
      }
      return "";
    };

    const isSelectedPatientAnesthesiaRequired = Boolean(
      selectedPatient?.isAnesthesiaRequired ?? checkAnesthesiaRequired(selectedPatient)
    );

    const openExecution = (patient) => {
      const isPacPending = Boolean(
        patient?.isPacPending ??
        (String(patient?.pacRequired || "").trim().toUpperCase() === "Y" &&
          String(patient?.pacDone || "").trim().toUpperCase() !== "Y")
      );

      if (isPacPending) {
        showPopup(
          "PAC Clearance is pending (PAC Required: Yes, PAC Done: No). Patient surgery execution cannot be opened.",
          "warning"
        );
        return;
      }

      const anesthesiaRequired =
        patient?.isAnesthesiaRequired ?? checkAnesthesiaRequired(patient);

      setSelectedPatient(patient);
      setActiveTab(anesthesiaRequired ? "anaesthesia" : "drugs");
      // Pre-fill primary surgeon initially from patient data
      teamMembersRef.current = [];
      setOperativeDetails({
        otSurgeryDetailId: null,
        procedurePerformed: "",
        surgicalFindings: "",
        estimatedBloodLoss: "",
        surgeryStartTime: "",
        surgeryEndTime: "",
        additionalNotes: "",
        primarySurgeon:
          patient?.surgeon && patient?.surgeon !== "-" ? patient.surgeon : "",
        primarySurgeonId: patient?.primarySurgeonId || patient?.surgeonId || null,
        assistantSurgeon: "",
        assistantSurgeonId: null,
        preOpDiagnosis: "",
        postOpDiagnosis: "",
        operativeNotes: "",
        drainPlaced: "No",
        complication: "No",
        complicationRemarks: "",
        specimenCollected: "No",
        postOperativeNotes: "",
        postOperativeInstructions: "",
      });
      setAnaesthesia({
        anaesthesiaTypeId: "",
        anaesthesiaType: "",
        anaesthesiaTypePrice: 0,
        anaesthetist: "",
        anaesthetistId: null,
        assistantAnaesthetist: "",
        assistantAnaesthetistId: null,
        anaesthesiaStart: toDateTimeLocal(new Date()),
        anaesthesiaEnd: "",
        airwayManagement: "",
        asaGradeId: "",
        asaGrade: "",
        preInductionBP: "",
        preInductionPulse: "",
        preInductionSpO2: "",
        anaesthesiaNotes: "",
        complication: "No",
        complicationDetails: "",
      });
      setAnaesthesiaErrors({});
      setOperativeErrors({});
      setDrugErrors({});
      setConsumableErrors({});
      setIsAnaesthesiaSaved(false);
      setIsOperativeSaved(false);
      setSignOut({
        procedureConfirmed: "Yes",
        instrumentCountConfirmed: "Yes",
        spongeCountConfirmed: "Yes",
        specimenLabeled: "Yes",
        equipmentIssues: "No",
        equipmentIssuesNotes: "",
        recoveryConcernsReviewed: "No",
        keyConcernsForRecovery: "",
        signoutRemarks: "",
        additionalSurgeryRemark: "",
      });
      setSignOutMeta({
        checklistStatus: "",
        signoutVerifiedBy: null,
        signoutVerifiedDatetime: null,
        finalizedBy: null,
        finalizedDatetime: null,
        status: "",
      });
      setSignOutChecklistAnswers({});
      setInitialSignOutChecklistAnswers({});
      setSelectedAdditionalSurgeryTypeId("");
      setSelectedAdditionalSurgeryId("");
      setAdditionalSurgeryOptions([]);
      setAdditionalSurgeries([]);
      setSelectedRecoveryBedId("");
      fetchRecoveryWardBeds();
      setDrugRows([createEmptyDrugRow(1)]);
      setSavedDrugsList([]);
      setSavedDrugsPage(1);
      setSavedDrugsTotalItems(0);
      setConsumableRows([createEmptyConsumableRow(1)]);
      setSavedConsumablesList([]);
      setSavedConsumablesPage(1);
      setSavedConsumablesTotalItems(0);
      setImplantRows([
        { id: 1, implantName: "", sizeSpec: "", qty: "", batchLotNo: "", usedBy: "" },
      ]);
      setView("execution");
      const bookingId = patient?.otBookingId ?? patient?.id;
      loadExecutionDetails(bookingId, patient);
      fetchSurgeryDrugs(bookingId, 0);
      fetchSurgeryConsumables(bookingId, 0);
      const sList = getPatientSurgeryList(patient);
      if (sList.length > 0) {
        setDrugTemplateFilterSurgeryId(sList[0].surgeryId);
        setConsumableTemplateFilterSurgeryId(sList[0].surgeryId);
        fetchActiveDrugTemplates(sList[0].surgeryId);
        fetchActiveConsumableTemplates(sList[0].surgeryId);
      }
    };

    const backToWorklist = () => {
      activeExecutionRequestRef.current += 1;
      if (setLoading) setLoading(false);
      setView("worklist");
      setSelectedPatient(null);
    };

    const handleSaveAnaesthesia = async () => {
      const lockWarning = getExecutionLockWarning();
      if (lockWarning) {
        showPopup(lockWarning, "warning");
        return;
      }

      if (!validateAllAnaesthesia()) {
        showPopup(
          "Please resolve validation errors in Anaesthesia details before saving.",
          "error"
        );
        return;
      }

      setSavingAnaesthesia(true);
      try {
        const username = getLoggedInUserName() || "Admin";

        const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
        const bookingRequestDtId = Number(
          selectedPatient?.otBookingRequestDtId ||
          selectedPatient?.surgeries?.[0]?.otBookingRequestDtId ||
          0
        );

        if (!bookingId || bookingId <= 0) {
          showPopup("Valid OT Booking ID is required.", "error");
          setSavingAnaesthesia(false);
          return;
        }
        if (!bookingRequestDtId || bookingRequestDtId <= 0) {
          showPopup("Valid OT Booking Request Detail ID is required.", "error");
          setSavingAnaesthesia(false);
          return;
        }

        const payload = {
          otBookingId: bookingId,
          otBookingRequestDtId: bookingRequestDtId,
          surgeryStartDatetime: toIsoStringOrNull(operativeDetails?.surgeryStartTime),
          surgeryEndDatetime: toIsoStringOrNull(operativeDetails?.surgeryEndTime),
          executionStatus: selectedPatient?.executionStatus || "IN_PROGRESS",
          signoutRemarks:
            signOut?.equipmentIssuesNotes ||
            signOut?.keyConcernsForRecovery ||
            signOut?.signoutRemarks ||
            null,
          signoutVerifiedBy: signOut?.confirmedBy || null,
          signoutVerifiedDatetime: null,
          executionRemarks: operativeDetails?.additionalNotes || null,
          anaesthesiaTypeId: anaesthesia.anaesthesiaTypeId
            ? Number(anaesthesia.anaesthesiaTypeId)
            : null,
          anaesthetistId: anaesthesia.anaesthetistId
            ? Number(anaesthesia.anaesthetistId)
            : null,
          assistantAnaesthetistId: anaesthesia.assistantAnaesthetistId
            ? Number(anaesthesia.assistantAnaesthetistId)
            : null,
          anaesthesiaStartDatetime: toIsoStringOrNull(anaesthesia.anaesthesiaStart),
          anaesthesiaEndDatetime: toIsoStringOrNull(anaesthesia.anaesthesiaEnd),
          airwayManagement: anaesthesia.airwayManagement
            ? anaesthesia.airwayManagement.trim()
            : null,
          asaGradeId: anaesthesia.asaGradeId ? Number(anaesthesia.asaGradeId) : null,
          preInductionBp: anaesthesia.preInductionBP
            ? anaesthesia.preInductionBP.trim()
            : null,
          preInductionPulse: anaesthesia.preInductionPulse
            ? parseInt(anaesthesia.preInductionPulse, 10)
            : null,
          preInductionSpo2: anaesthesia.preInductionSpO2
            ? parseFloat(anaesthesia.preInductionSpO2)
            : null,
          anaesthesiaNotes: anaesthesia.anaesthesiaNotes
            ? anaesthesia.anaesthesiaNotes.trim()
            : null,
          complication: toYesNoFlag(anaesthesia.complication, "N"),
          complicationRemarks:
            toYesNoFlag(anaesthesia.complication, "N") === "Y" && anaesthesia.complicationDetails
              ? anaesthesia.complicationDetails.trim()
              : null,
          lastChgBy: username,
        };

        const res = await postRequest(SURGERY_ANAESTHESIA, payload);
        setIsAnaesthesiaSaved(true);

        const savedAnaesthesiaPrice =
          res?.response?.anaesthesia?.anaesthesiaTypePrice ??
          res?.response?.anaesthesiaTypePrice;
        if (savedAnaesthesiaPrice !== undefined && savedAnaesthesiaPrice !== null) {
          setAnaesthesia((prev) => ({
            ...prev,
            anaesthesiaTypePrice: Number(savedAnaesthesiaPrice) || 0,
          }));
        }

        const successMsg =
          res?.message ||
          "Anaesthesia details saved successfully!";
        showPopup(successMsg, "success");

        const updatedExecStatus =
          res?.response?.execution?.executionStatus || res?.response?.executionStatus;
        if (updatedExecStatus) {
          setSelectedPatient((prev) => ({
            ...prev,
            executionStatus: updatedExecStatus,
            status: updatedExecStatus,
          }));
        }

        // Refresh worklist so latest status and data reflect
        fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
      } catch (error) {
        console.error("Error saving anaesthesia details:", error);
        const errorMsg =
          error?.message ||
          error?.response?.message ||
          "Failed to save Anaesthesia details. Please try again.";
        showPopup(errorMsg, "error");
      } finally {
        setSavingAnaesthesia(false);
      }
    };

    const handleSaveDrugs = async () => {
      const lockWarning = getExecutionLockWarning();
      if (lockWarning) {
        showPopup(lockWarning, "warning");
        return;
      }

      const enteredRows = drugRows.filter(
        (row) => (row.drugName && row.drugName.trim()) || row.itemId
      );
      if (enteredRows.length === 0) {
        showPopup("Please add at least one drug before saving.", "warning");
        return;
      }

      if (!validateAllDrugs()) {
        showPopup(
          "Please provide valid quantity and unit for entered drugs.",
          "error"
        );
        return;
      }

      const missingItemId = enteredRows.some((row) => !row.itemId);
      if (missingItemId) {
        showPopup(
          "Please select a valid drug from the search dropdown for all entered rows.",
          "warning"
        );
        return;
      }

      const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
      const bookingRequestDtId = Number(
        selectedPatient?.otBookingRequestDtId ||
        selectedPatient?.surgeries?.[0]?.otBookingRequestDtId ||
        0
      );

      if (!bookingId || bookingId <= 0) {
        showPopup("Valid OT Booking ID is required.", "error");
        return;
      }
      if (!bookingRequestDtId || bookingRequestDtId <= 0) {
        showPopup("Valid OT Booking Request Detail ID is required.", "error");
        return;
      }

      setSavingTab("drugs");
      try {
        const payload = {
          otBookingId: bookingId,
          otBookingRequestDtId: bookingRequestDtId,
          items: enteredRows.map((row) => ({
            itemId: Number(row.itemId),
            quantity: Number(row.qty),
            batchNo: row.batchNo ? String(row.batchNo).trim() : null,
          })),
        };

        const res = await postRequest(SURGERY_DRUG, payload);
        showPopup(res?.message || "Drugs saved successfully!", "success");
        setDrugRows([createEmptyDrugRow(1)]);
        setDrugErrors({});
        fetchSurgeryDrugs(bookingId, 0);
        fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
      } catch (error) {
        console.error("Error saving surgery drugs:", error);
        const errorMsg =
          error?.message ||
          error?.response?.message ||
          "Failed to save Drugs details. Please try again.";
        showPopup(errorMsg, "error");
      } finally {
        setSavingTab(null);
      }
    };

    const handleSaveConsumables = async () => {
      const lockWarning = getExecutionLockWarning();
      if (lockWarning) {
        showPopup(lockWarning, "warning");
        return;
      }

      const enteredRows = consumableRows.filter(
        (row) => (row.item && row.item.trim()) || row.itemId
      );
      if (enteredRows.length === 0) {
        showPopup("Please add at least one consumable before saving.", "warning");
        return;
      }

      if (!validateAllConsumables()) {
        showPopup(
          "Please provide valid used quantity for entered consumables.",
          "error"
        );
        return;
      }

      const missingItemId = enteredRows.some((row) => !row.itemId);
      if (missingItemId) {
        showPopup(
          "Please select a valid consumable item from the search dropdown for all entered rows.",
          "warning"
        );
        return;
      }

      const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
      const bookingRequestDtId = Number(
        selectedPatient?.otBookingRequestDtId ||
        selectedPatient?.surgeries?.[0]?.otBookingRequestDtId ||
        0
      );

      if (!bookingId || bookingId <= 0) {
        showPopup("Valid OT Booking ID is required.", "error");
        return;
      }
      if (!bookingRequestDtId || bookingRequestDtId <= 0) {
        showPopup("Valid OT Booking Request Detail ID is required.", "error");
        return;
      }

      setSavingTab("consumables");
      try {
        const payload = {
          otBookingId: bookingId,
          otBookingRequestDtId: bookingRequestDtId,
          items: enteredRows.map((row) => ({
            itemId: Number(row.itemId),
            quantity: Number(row.used),
            plannedQuantity: Number(row.planned || 0),
            batchNo: row.batchNo ? String(row.batchNo).trim() : null,
          })),
        };

        const res = await postRequest(SURGERY_CONSUMABLE, payload);
        showPopup(res?.message || "Consumables saved successfully!", "success");
        setConsumableRows([createEmptyConsumableRow(1)]);
        setConsumableErrors({});
        fetchSurgeryConsumables(bookingId, 0);
        fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
      } catch (error) {
        console.error("Error saving surgery consumables:", error);
        const errorMsg =
          error?.message ||
          error?.response?.message ||
          "Failed to save Consumables details. Please try again.";
        showPopup(errorMsg, "error");
      } finally {
        setSavingTab(null);
      }
    };

  const handleSaveOperative = async (isDraft = false) => {
    const lockWarning = getExecutionLockWarning();
    if (lockWarning) {
      showPopup(lockWarning, "warning");
      return;
    }

    if (!validateAllOperative(isDraft)) {
      showPopup(
        "Please resolve validation errors in Operative details before saving.",
        "error"
      );
      return;
    }

    const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
    if (!bookingId || bookingId <= 0) {
      showPopup("Valid OT Booking ID is required.", "error");
      return;
    }

    setSavingTab(isDraft ? "operativeDraft" : "operative");
    try {
      const isComplicationYes = toYesNoFlag(operativeDetails.complication, "N") === "Y";
      const payload = {
        status: isDraft ? "D" : "Y",
        otBookingId: bookingId,
        surgeryStartDatetime: toIsoStringOrNull(operativeDetails.surgeryStartTime),
        surgeryEndDatetime: toIsoStringOrNull(operativeDetails.surgeryEndTime),
        primarySurgeonId: operativeDetails.primarySurgeonId
          ? Number(operativeDetails.primarySurgeonId)
          : null,
        assistantSurgeonId: operativeDetails.assistantSurgeonId
          ? Number(operativeDetails.assistantSurgeonId)
          : null,
        preOpDiagnosis: operativeDetails.preOpDiagnosis
          ? operativeDetails.preOpDiagnosis.trim()
          : null,
        postOpDiagnosis: operativeDetails.postOpDiagnosis
          ? operativeDetails.postOpDiagnosis.trim()
          : null,
        procedurePerformed: operativeDetails.procedurePerformed
          ? operativeDetails.procedurePerformed.trim()
          : null,
        operativeFindings: operativeDetails.surgicalFindings
          ? operativeDetails.surgicalFindings.trim()
          : null,
        operativeNotes: operativeDetails.operativeNotes
          ? operativeDetails.operativeNotes.trim()
          : null,
        estimatedBloodLossMl:
          operativeDetails.estimatedBloodLoss !== "" &&
          operativeDetails.estimatedBloodLoss !== null &&
          operativeDetails.estimatedBloodLoss !== undefined
            ? Number(operativeDetails.estimatedBloodLoss)
            : null,
        drainPlaced: toYesNoFlag(operativeDetails.drainPlaced, "N"),
        complication: toYesNoFlag(operativeDetails.complication, "N"),
        complicationRemarks:
          isComplicationYes && operativeDetails.complicationRemarks
            ? operativeDetails.complicationRemarks.trim()
            : null,
        specimenCollected: toYesNoFlag(operativeDetails.specimenCollected, "N"),
        postOperativeNotes: operativeDetails.postOperativeNotes
          ? operativeDetails.postOperativeNotes.trim()
          : null,
        postOperativeInstructions: operativeDetails.postOperativeInstructions
          ? operativeDetails.postOperativeInstructions.trim()
          : null,
      };

      const res = await postRequest(SURGERY_DETAIL, payload);
      setIsOperativeSaved(true);
      showPopup(
        res?.message ||
          (isDraft
            ? "Operative details saved as draft!"
            : "Operative details submitted successfully!"),
        "success"
      );

      const savedDetail = res?.response;
      if (savedDetail && typeof savedDetail === "object") {
        setOperativeDetails((prev) =>
          mapSurgeryDetailToOperativeState(prev, savedDetail, {
            rawTeamMembers: teamMembersRef.current,
          })
        );
      }

      const updatedExecStatus =
        savedDetail?.execution?.executionStatus ||
        savedDetail?.executionStatus ||
        (!isDraft ? "COMPLETED" : undefined);
      const updatedExecId =
        savedDetail?.execution?.otSurgeryExecutionId ?? savedDetail?.otSurgeryExecutionId;
      if (updatedExecStatus || updatedExecId !== undefined) {
        setSelectedPatient((prev) =>
          prev
            ? {
                ...prev,
                otSurgeryExecutionId: updatedExecId ?? prev.otSurgeryExecutionId,
                executionStatus: updatedExecStatus || prev.executionStatus,
                status: updatedExecStatus || prev.status,
                worklistStatus:
                  savedDetail?.execution?.status ??
                  savedDetail?.status ??
                  (!isDraft ? "Y" : prev.worklistStatus),
              }
            : prev
        );
      }

      fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
    } catch (error) {
      console.error("Error saving operative details:", error);
      const errorMsg =
        error?.message ||
        error?.response?.message ||
        "Failed to save Operative details. Please try again.";
      showPopup(errorMsg, "error");
    } finally {
      setSavingTab(null);
    }
  };

  const handleSaveSignOut = async (isDraft = false) => {
    if (isSelectedPatientPacPending) {
      showPopup(
        "PAC Clearance is pending for this patient. Data cannot be saved.",
        "warning"
      );
      return;
    }

    if (String(signOutMeta?.checklistStatus || "").toUpperCase() === "S") {
      showPopup(
        "Surgical Sign-Out is already finalized and cannot be modified.",
        "warning"
      );
      return;
    }

    const bookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
    if (!bookingId || bookingId <= 0) {
      showPopup("Valid OT Booking ID is required.", "error");
      return;
    }

    // Send only changed checklist items; unchanged saved items are preserved by the API.
    const itemsToSubmit = signOutChecklistItems
      .filter((item) => {
        const initialStatus = initialSignOutChecklistAnswers[item.checklistId] ?? null;
        const currentStatus = signOutChecklistAnswers[item.checklistId] ?? null;
        return currentStatus !== null && currentStatus !== initialStatus;
      })
      .map((item) => ({
        checklistId: item.checklistId,
        verificationStatus: signOutChecklistAnswers[item.checklistId],
      }));

    const additionalSurgeryIds = additionalSurgeries
      .map((item) => Number(item.surgeryId))
      .filter((id) => id > 0);

    const hasAnyAnswer = signOutChecklistItems.some((item) =>
      Boolean(signOutChecklistAnswers[item.checklistId])
    );

    const hasAssignedBed =
      selectedPatient?.bedId !== null &&
      selectedPatient?.bedId !== undefined &&
      selectedPatient?.bedId !== "";
    const transferBedId = Number(selectedRecoveryBedId) || 0;
    const shouldTransferOnFinalize = !isDraft && !hasAssignedBed;

    if (!isDraft) {
      const missingMandatory = signOutChecklistItems.some(
        (item) => item.isMandatory && !signOutChecklistAnswers[item.checklistId]
      );
      if (missingMandatory) {
        showPopup(
          "Please verify all mandatory (*) checklist items before finalizing surgery.",
          "error"
        );
        return;
      }
      if (shouldTransferOnFinalize && (!transferBedId || transferBedId <= 0)) {
        showPopup(
          "Please select a bed in Post-Operative Recovery ward before finalizing surgery.",
          "warning"
        );
        return;
      }
    } else if (
      !hasAnyAnswer &&
      additionalSurgeryIds.length === 0 &&
      !(signOut?.signoutRemarks && signOut.signoutRemarks.trim()) &&
      !(signOut?.additionalSurgeryRemark && signOut.additionalSurgeryRemark.trim())
    ) {
      showPopup(
        "Please select at least one checklist item, add an additional surgery, or enter remarks before saving draft.",
        "warning"
      );
      return;
    }

    setSavingTab(isDraft ? "signoutDraft" : "signout");
    try {
      const payload = {
        otBookingId: bookingId,
        checklistStatus: isDraft ? "D" : "S",
        signoutRemarks: signOut?.signoutRemarks ? signOut.signoutRemarks.trim() : "",
        additionalSurgeryRemark: signOut?.additionalSurgeryRemark
          ? signOut.additionalSurgeryRemark.trim()
          : "",
        additionalSurgeryId: additionalSurgeryIds,
        items: itemsToSubmit,
      };

      const res = await postRequest(SURGERY_SIGNOUT, payload);
      setInitialSignOutChecklistAnswers((prev) => {
        const next = { ...prev };
        itemsToSubmit.forEach((item) => {
          next[item.checklistId] = item.verificationStatus;
        });
        return next;
      });
      const savedSignOut = res?.response;
      if (savedSignOut && typeof savedSignOut === "object") {
        applySignOutResponse(savedSignOut, { replaceAll: false });
        setSelectedPatient((prev) =>
          prev
            ? {
                ...prev,
                otSurgeryExecutionId:
                  savedSignOut.otSurgeryExecutionId ?? prev.otSurgeryExecutionId,
                executionStatus:
                  savedSignOut.executionStatus || prev.executionStatus,
                status: savedSignOut.executionStatus || prev.status,
                worklistStatus:
                  savedSignOut?.status === "Y" || !isDraft
                    ? "Y"
                    : prev.worklistStatus,
              }
            : prev
        );
      }

      let transferRes = null;
      if (shouldTransferOnFinalize) {
        try {
          transferRes = await postRequest(POST_RECOVERY_BED_TRANSFER, {
            otBookingId: bookingId,
            bedId: transferBedId,
          });
          setSelectedPatient((prev) =>
            prev ? { ...prev, bedId: transferBedId } : prev
          );
          setSelectedRecoveryBedId("");
          fetchRecoveryWardBeds();
        } catch (transferError) {
          console.error(
            "Error transferring patient after finalizing surgery:",
            transferError
          );
          fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
          showPopup(
            transferError?.message ||
              transferError?.response?.message ||
              "Surgery finalized, but failed to transfer patient to Post-Operative Recovery ward.",
            "error"
          );
          return;
        }
      }

      const defaultSuccessMsg = isDraft
        ? "Surgical Sign-Out saved as draft!"
        : shouldTransferOnFinalize
          ? "Surgery finalized and patient transferred to Post-Operative Recovery ward successfully!"
          : "Surgery finalized and charges posted successfully!";
      const apiMsg =
        (transferRes?.message &&
        transferRes.message.toLowerCase() !== "success"
          ? transferRes.message
          : null) ||
        (res?.message && res.message.toLowerCase() !== "success"
          ? res.message
          : null);

      showPopup(apiMsg || defaultSuccessMsg, "success");
      fetchPatientSurgeryWorklist(currentPage - 1, appliedFilters.search);
    } catch (error) {
      console.error("Error saving surgical sign-out:", error);
      const errorMsg =
        error?.message ||
        error?.response?.message ||
        "Failed to save Surgical Sign-Out. Please try again.";
      showPopup(errorMsg, "error");
    } finally {
      setSavingTab(null);
    }
  };

    const handleSaveTab = async (tabLabel) => {
      const lockWarning = getExecutionLockWarning();
      if (lockWarning) {
        showPopup(lockWarning, "warning");
        return;
      }

      const currentTab = activeTab.toLowerCase();
      const labelLower = (tabLabel || "").toLowerCase();

      if (currentTab === "anaesthesia" || labelLower.includes("anaesthesia")) {
        handleSaveAnaesthesia();
        return;
      } else if (
        currentTab === "drugs" ||
        labelLower.includes("drugs") ||
        labelLower.includes("drug")
      ) {
        handleSaveDrugs();
        return;
      } else if (
        currentTab === "consumables" ||
        labelLower.includes("consumable")
      ) {
        handleSaveConsumables();
        return;
      } else if (currentTab === "operative" || labelLower.includes("operative")) {
        handleSaveOperative(labelLower.includes("draft"));
        return;
      }

      showPopup(`${tabLabel} saved successfully!`, "success");
      const tabKey = labelLower.includes("drug")
        ? "drugs"
        : labelLower.includes("consumable")
          ? "consumables"
          : labelLower.includes("implant")
            ? "implants"
            : labelLower.includes("operative")
              ? "operative"
              : labelLower.includes("sign")
                ? "signout"
                : currentTab;

      setSavingTab(tabKey);
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        showPopup(`${tabLabel} saved successfully!`, "success");
      } finally {
        setSavingTab(null);
      }
    };

    // ============================================================

    return {
      activeConsumableDropdownRowId,
      activeDrugDropdownRowId,
      additionalSurgeries,
      additionalSurgeryOptions,
      additionalSurgeryTypes,
      anaesthesia,
      anaesthesiaErrors,
      anaesthesiaTypes,
      asaGrades,
      backToWorklist,
      complications,
      consumableDropdownOptions,
      consumableDropdownRect,
      consumableErrors,
      consumableInputRefs,
      consumableRows,
      consumableTemplateFilterSurgeryId,
      consumableTemplateForm,
      consumableTemplateView,
      consumableTemplates,
      drugDropdownOptions,
      drugDropdownRect,
      drugErrors,
      drugInputRefs,
      drugRows,
      drugTemplateFilterSurgeryId,
      drugTemplateForm,
      drugTemplateView,
      drugTemplates,
      expandedConsumableTemplateId,
      expandedDrugTemplateId,
      fetchActiveConsumableTemplates,
      fetchActiveDrugTemplates,
      fetchAnaesthesiaTypes,
      fetchAsaGrades,
      getPatientSurgeryList,
      handleAddConsumableRow,
      handleAddDrugRow,
      handleAddImplantRow,
      handleAddSpecimenRow,
      handleAddTemplateConsumableRow,
      handleAddTemplateDrugRow,
      handleAddAdditionalSurgery,
      handleAdditionalSurgeryChange,
      handleAdditionalSurgeryTypeChange,
      handleAnaesthesiaBlur,
      handleAnaesthesiaChange,
      handleApplyConsumableTemplate,
      handleApplyDrugTemplate,
      handleComplicationsChange,
      handleConsumableDropdownScroll,
      handleConsumableInputChange,
      handleConsumableInputFocus,
      handleConsumableRowChange,
      handleDeleteConsumableTemplate,
      handleDeleteDrugTemplate,
      handleDrugDropdownScroll,
      handleDrugInputChange,
      handleDrugInputFocus,
      handleDrugRowChange,
      handleEditConsumableTemplate,
      handleEditDrugTemplate,
      handleImplantRowChange,
      handleNewConsumableTemplate,
      handleNewDrugTemplate,
      handleOperativeBlur,
      handleOperativeChange,
      handleRemoveConsumableRow,
      handleRemoveDrugRow,
      handleRemoveImplantRow,
      handleRemoveSpecimenRow,
      handleRemoveTemplateConsumableRow,
      handleRemoveTemplateDrugRow,
      handleRemoveAdditionalSurgery,
      handleSaveAnaesthesia,
      handleSaveConsumableTemplate,
      handleSaveConsumables,
      handleSaveDrugTemplate,
      handleSaveDrugs,
      handleSaveOperative,
      handleSaveSignOut,
      handleSaveTab,
      handleSavedConsumablesPageChange,
      handleSavedDrugsPageChange,
      handleSelectConsumableDropdown,
      handleSelectDrugDropdown,
      handleSelectTemplateConsumable,
      handleSelectTemplateDrug,
      handleSignOutChange,
      handleSignOutChecklistAnswerChange,
      handleSpecimenRowChange,
      handleTransferToRecoveryWard,
      handleTemplateConsumableInputChange,
      handleTemplateConsumableRowChange,
      handleTemplateDrugInputChange,
      handleTemplateDrugRowChange,
      implantRows,
      isAnaesthesiaSaved,
      isOperativeSaved,
      isSelectedPatientAnesthesiaRequired,
      isSelectedPatientExecutionCompleted,
      isSelectedPatientPacPending,
      loadingAdditionalSurgeries,
      loadingAdditionalSurgeryTypes,
      loadingAnaesthesiaTypes,
      loadingAsaGrades,
      loadingConsumableDropdown,
      loadingConsumableTemplates,
      loadingDrugDropdown,
      loadingDrugTemplates,
      loadingRecoveryWardBeds,
      loadingSavedConsumables,
      loadingSavedDrugs,
      loadingSignOutChecklist,
      openConsumableTemplateModal,
      openDrugTemplateModal,
      openExecution,
      operativeDetails,
      operativeErrors,
      recoveryWardBeds,
      savedConsumablesList,
      savedConsumablesPage,
      savedConsumablesTotalItems,
      savedDrugsList,
      savedDrugsPage,
      savedDrugsTotalItems,
      savingAnaesthesia,
      savingConsumableTemplate,
      savingDrugTemplate,
      savingTab,
      selectedAdditionalSurgeryId,
      selectedAdditionalSurgeryTypeId,
      selectedRecoveryBedId,
      setAnaesthesia,
      setAnaesthesiaErrors,
      setConsumableErrors,
      setConsumableRows,
      setConsumableTemplateFilterSurgeryId,
      setConsumableTemplateForm,
      setConsumableTemplateView,
      setDrugErrors,
      setDrugRows,
      setDrugTemplateFilterSurgeryId,
      setDrugTemplateForm,
      setDrugTemplateView,
      setExpandedConsumableTemplateId,
      setExpandedDrugTemplateId,
      setSelectedRecoveryBedId,
      setShowConsumableDropdown,
      setShowConsumableTemplateModal,
      setShowDrugDropdown,
      setShowDrugTemplateModal,
      setShowTemplateConsumableDropdown,
      setShowTemplateDrugDropdown,
      setTemplateConsumableDropdownRect,
      setTemplateConsumableSearchActiveIdx,
      setTemplateDrugDropdownRect,
      setTemplateDrugSearchActiveIdx,
      showConsumableDropdown,
      showConsumableTemplateModal,
      showDrugDropdown,
      showDrugTemplateModal,
      showTemplateConsumableDropdown,
      showTemplateDrugDropdown,
      signOut,
      signOutChecklistAnswers,
      signOutChecklistItems,
      signOutMeta,
      specimenRows,
      templateConsumableDropdownRect,
      templateConsumableInputRefs,
      templateConsumableSearchActiveIdx,
      templateDrugDropdownRect,
      templateDrugInputRefs,
      templateDrugSearchActiveIdx,
      transferringToRecovery,
    };
  };

  export default useSurgeryExecutionTabs;
