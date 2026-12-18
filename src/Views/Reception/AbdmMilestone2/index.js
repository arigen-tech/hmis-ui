import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import Swal from "sweetalert2";
import { integrationService } from "../../../service/integrationService";
import { postRequest, getRequest, postPublicRequest } from "../../../service/apiService";
import { FOLLOWUP_PATIENTS_LIST } from "../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../utils/dateUtils";
import Pagination from "../../../Components/Pagination";
import Popup from "../../../Components/popup";
import "./abdmMilestone2.css";

// Assuming you have a dateUtils file. If not, this fallback formats to "DD-MMM-YYYY" (e.g. 01-Dec-2026)
const formatRecordDate = (dateString) => {
  if (!dateString) return "--";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const day = String(date.getDate()).padStart(2, "0");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

const AbdmMilestone2 = () => {
  // Global States
  const [activeTab, setActiveTab] = useState("linking");
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [loading, setLoading] = useState(false);

  const [showSuccessLinked, setShowSuccessLinked] = useState(false);
  const [showFailedLinked, setShowFailedLinked] = useState(false);
  const [viewRecords, setViewRecords] = useState(false);

  // --- ABDM HIE Details Popup State ---
  const [showHieDetailsModal, setShowHieDetailsModal] = useState(false);
  const [hieModalClosing, setHieModalClosing] = useState(false);
  const [hieDetailsLoading, setHieDetailsLoading] = useState(false);
  const [hieDetails, setHieDetails] = useState(null);
  const [hieDetailsError, setHieDetailsError] = useState(null);
  const [activeViewRecordKey, setActiveViewRecordKey] = useState(null);
  const [hiePopupPos, setHiePopupPos] = useState({
    top: 0,
    left: 0,
    placement: "left", // 'left' | 'right' | 'bottom' | 'top'
    arrowOffset: 32,
    buttonRect: null,
  });
  const hiePopupRef = useRef(null);

  // --- Popup State ---
  const [popupMessage, setPopupMessage] = useState(null);

  // --- Search & Table States ---
  const [searchMobile, setSearchMobile] = useState("");
  const [searchName, setSearchName] = useState("");
  const [searchUhid, setSearchUhid] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isSearching, setIsSearching] = useState(false);
  const [isTableLoading, setIsTableLoading] = useState(false);

  // --- Health Records & Dropdown States ---
  const [documentTypes, setDocumentTypes] = useState([]);
  const [selectedHiType, setSelectedHiType] = useState("");
  const [selectedLinkingStatus, setSelectedLinkingStatus] = useState("");
  const [healthRecords, setHealthRecords] = useState([]);
  const [recordsTotalItems, setRecordsTotalItems] = useState(0);
  const [recordsCurrentPage, setRecordsCurrentPage] = useState(1);
  const [isHealthRecordsLoading, setIsHealthRecordsLoading] = useState(false);
  const [selectedRecordRefs, setSelectedRecordRefs] = useState([]);

  // --- Summary Counts States ---
  const [recordCounts, setRecordCounts] = useState({
    totalRecords: 0,
    linkedCount: 0,
    notLinkedCount: 0,
  });
  const [isCountsLoading, setIsCountsLoading] = useState(false);

  // --- Linking Spinner States ---
  const [isLinkingSelected, setIsLinkingSelected] = useState(false);
  const [linkingRowId, setLinkingRowId] = useState(null);

  // Search & Patient States
  const [searchQuery, setSearchQuery] = useState("");
  const [patientsList, setPatientsList] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientRecords, setPatientRecords] = useState([]);
  const [selectedRecords, setSelectedRecords] = useState([]);
  const [abhaAddressInput, setAbhaAddressInput] = useState("");

  // OTP Modal States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [linkingTransactionId, setLinkingTransactionId] = useState("");

  // Consent Management States
  const [consentsList, setConsentsList] = useState([]);
  const [consentForm, setConsentForm] = useState({
    abhaAddress: "",
    purpose: "REFERRAL",
    hiTypes: ["OPD_PRESCRIPTION", "DIAGNOSTIC_REPORT"],
    dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    dateTo: new Date().toISOString().split("T")[0],
    expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    accessMode: "VIEW",
  });

  // Decrypted Clinical Data Viewer States
  const [showClinicalViewer, setShowClinicalViewer] = useState(false);
  const [activeClinicalRecord, setActiveClinicalRecord] = useState(null);

  // Mock Data Sets for Demo Mode
  const mockPatients = [
    { patientId: "P-1092", uhidNo: "UHID-2026-0092", patientName: "Aarav Sharma", gender: "Male", age: 34, mobileNo: "9876543210", abhaNumber: "91-2304-9843-1209", abhaAddress: "aaravsharma@abdm", isLinked: true },
    { patientId: "P-1093", uhidNo: "UHID-2026-0093", patientName: "Priya Patel", gender: "Female", age: 29, mobileNo: "8765432109", abhaNumber: "", abhaAddress: "", isLinked: false },
  ];

  const mockCareContexts = {
    "P-1092": [
      { id: "CC-101", referenceNumber: "OPD-2201", display: "OPD Consultation - General Medicine", type: "OPD", date: "2026-06-20", linked: true },
    ],
  };

  const mockConsentRequests = [
    { consentRequestId: "CR-8802", abhaAddress: "aaravsharma@abdm", purpose: "REFERRAL", hiTypes: ["OPD_PRESCRIPTION", "DIAGNOSTIC_REPORT"], status: "GRANTED", expiry: "2026-07-15T18:30", dateFrom: "2026-06-01", dateTo: "2026-06-30" },
  ];

  const mockDecryptedRecords = {
    "CR-8802": { patient: { name: "Aarav Sharma", age: 34, gender: "Male" }, provider: { hospital: "City General Hospital", doctor: "Dr. Rajesh Gupta (MD)" }, diagnosis: "Acute Brachial Plexus Neuritis / Viral Fever", prescriptions: [], investigations: [] },
  };

  // Initialize Lists on Mount/Mode Switch
  useEffect(() => {
    if (isDemoMode) {
      setPatientsList(mockPatients);
      setConsentsList(mockConsentRequests);
    } else {
      setPatientsList([]);
      setSelectedPatient(null);
      setPatientRecords([]);
      setSelectedRecords([]);
      fetchRealConsents();
    }
  }, [isDemoMode]);

  const showPopup = (message, type = "info") => {
    setPopupMessage({
      message,
      type,
      onClose: () => setPopupMessage(null),
    });
  };

  // Fetch real consent requests from server
  const fetchRealConsents = async () => {
    setLoading(true);
    try {
      const response = await integrationService.fetchConsentRequests();
      if (response && response.response) {
        setConsentsList(response.response.content || response.response || []);
      }
    } catch (error) {
      console.error("Error fetching real consents:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- Helpers for ABDM Linking ---
  const getGenderCode = (genderStr) => {
    if (!genderStr) return "O";
    const lower = genderStr.toLowerCase();
    if (lower === "male") return "M";
    if (lower === "female") return "F";
    return "O";
  };

  const getYearOfBirth = (ageStr) => {
    if (!ageStr) return null;
    const match = ageStr.match(/(\d+)Y/);
    if (match && match[1]) {
      return new Date().getFullYear() - parseInt(match[1]);
    }
    return null;
  };

  const buildCareContext = (record) => {
    return {
      source: record.source,
      sourceId: String(record.sourceId),
      display: `${record.source} visit ${record.orderDate}`,
    };
  };

  // --- Linking Single Record ---
  const handleLinkSingleRecord = async (record) => {
    if (!selectedPatient?.isPatientAbhaLinked) {
      showPopup("Patient is not linked with ABHA. First link the patient, then proceed.", "warning");
      return;
    }

    const currentPatientId = selectedPatient.id;
    const currentHiType = selectedHiType;
    const currentStatus = selectedLinkingStatus;
    const currentPage = recordsCurrentPage;

    setLinkingRowId(record.sourceId);
    try {
      const payload = {
        patientId: String(selectedPatient.id),
        patientName: selectedPatient.fullName,
        gender: getGenderCode(selectedPatient.gender),
        yearOfBirth: getYearOfBirth(selectedPatient.patientAge),
        abhaNumber: selectedPatient.patientAbhaId,
        abhaAddress: selectedPatient.patientAbhaAddress,
        careContexts: [buildCareContext(record)],
      };

      const res = await postPublicRequest("/api/v1/abdm/m2/link/initiate", payload);

      if (res && (res.status === true || res.status === 200)) {
        showPopup(res.message || "Care context link request submitted.", "success");

        setTimeout(async () => {
          await fetchPatientRecords(currentPatientId, currentHiType, currentStatus, currentPage);
          await fetchRecordCounts(currentPatientId, currentHiType); // Refresh counts
          setLinkingRowId(null);
        }, 1000);
        return;
      } else {
        showPopup(res.message || "Failed to link record.", "error");
      }
    } catch (error) {
      showPopup(error.message || "An error occurred while linking.", "error");
    }

    if (linkingRowId === record.sourceId) {
      setLinkingRowId(null);
    }
  };

  // --- Linking Multiple Selected Records ---
  const handleInitiateLinking = async () => {
    if (!selectedPatient?.isPatientAbhaLinked) {
      showPopup("Patient is not linked with ABHA. First link the patient, then proceed.", "warning");
      return;
    }

    if (selectedRecordRefs.length === 0) {
      showPopup("Please select at least one record to link.", "warning");
      return;
    }

    const currentPatientId = selectedPatient.id;
    const currentHiType = selectedHiType;
    const currentStatus = selectedLinkingStatus;
    const currentPage = recordsCurrentPage;

    setIsLinkingSelected(true);
    try {
      const selectedContexts = healthRecords
        .filter((r) => selectedRecordRefs.includes(r.referenceNo))
        .map(buildCareContext);

      const payload = {
        patientId: String(selectedPatient.id),
        patientName: selectedPatient.fullName,
        gender: getGenderCode(selectedPatient.gender),
        yearOfBirth: getYearOfBirth(selectedPatient.patientAge),
        abhaNumber: selectedPatient.patientAbhaId,
        abhaAddress: selectedPatient.patientAbhaAddress,
        careContexts: selectedContexts,
      };

      const res = await postPublicRequest("/api/v1/abdm/m2/link/initiate", payload);

      if (res && (res.status === true || res.status === 200)) {
        showPopup(res.message || "Care contexts link request submitted.", "success");
        setSelectedRecordRefs([]);

        setTimeout(async () => {
          await fetchPatientRecords(currentPatientId, currentHiType, currentStatus, currentPage);
          await fetchRecordCounts(currentPatientId, currentHiType); // Refresh counts
          setIsLinkingSelected(false);
        }, 1000);
        return;
      } else {
        showPopup(res.message || "Failed to link records.", "error");
      }
    } catch (error) {
      showPopup(error.message || "An error occurred while linking.", "error");
    }

    if (isLinkingSelected) {
      setIsLinkingSelected(false);
    }
  };

  // --- Search Function ---
  const handleSearchPatient = async (e) => {
    if (e) e.preventDefault();

    setIsSearching(true);
    try {
      const payload = {
        mobileNo: searchMobile.trim() || null,
        patientName: searchName.trim() || null,
        uhidNo: searchUhid.trim() || null,
        appointmentDate: null,
      };

      const response = await postRequest(`/registration/searchPatient?page=0&size=${itemsPerPage}`, payload);

      if (response && response.status === 200 && response.response) {
        setSearchResults(response.response.content || []);
        setTotalResults(response.response.totalElements || 0);
        setCurrentPage(1);
      } else {
        setSearchResults([]);
        setTotalResults(0);
      }
    } catch (error) {
      console.error("Search failed:", error);
      Swal.fire("Error", error.message || "Failed to search patients.", "error");
      setSearchResults([]);
      setTotalResults(0);
    } finally {
      setIsSearching(false);
    }
  };

  // --- Pagination Handler ---
  const handlePageChange = async (newPage) => {
    setIsTableLoading(true);
    try {
      const payload = {
        mobileNo: searchMobile.trim() || null,
        patientName: searchName.trim() || null,
        uhidNo: searchUhid.trim() || null,
        appointmentDate: null,
      };

      const response = await postRequest(`/registration/searchPatient?page=${newPage - 1}&size=${itemsPerPage}`, payload);

      if (response && response.status === 200 && response.response) {
        setSearchResults(response.response.content || []);
        setTotalResults(response.response.totalElements || 0);
        setCurrentPage(newPage);
      }
    } catch (error) {
      console.error("Page change failed:", error);
      Swal.fire("Error", error.message || "Failed to load page data.", "error");
    } finally {
      setIsTableLoading(false);
    }
  };

  // --- Reset Search Handler ---
  const handleResetSearch = () => {
    setSearchMobile("");
    setSearchName("");
    setSearchUhid("");

    setSearchResults([]);
    setTotalResults(0);
    setCurrentPage(1);

    setViewRecords(false);
    setSelectedPatient(null);
    setHealthRecords([]);
    setRecordsTotalItems(0);
    setSelectedRecordRefs([]);
    setDocumentTypes([]);
    setSelectedHiType("");
    setSelectedLinkingStatus("");
    setRecordCounts({ totalRecords: 0, linkedCount: 0, notLinkedCount: 0 });
  };

  // --- Summary Counts Fetching Logic ---
  const fetchRecordCounts = async (patientId, hiType) => {
    if (!patientId || !hiType) return;
    setIsCountsLoading(true);
    try {
      const res = await getRequest(`/api/v1/abdm/m2/records/count/${patientId}?hiType=${hiType}`);
      if (res && res.status === 200 && res.response) {
        setRecordCounts({
          totalRecords: res.response.totalRecords || 0,
          linkedCount: res.response.linkedCount || 0,
          notLinkedCount: res.response.notLinkedCount || 0,
        });
      } else {
        setRecordCounts({ totalRecords: 0, linkedCount: 0, notLinkedCount: 0 });
      }
    } catch (error) {
      console.error("Error fetching record counts:", error);
      setRecordCounts({ totalRecords: 0, linkedCount: 0, notLinkedCount: 0 });
    } finally {
      setIsCountsLoading(false);
    }
  };

  // --- Health Records Fetching Logic ---
  const fetchPatientRecords = async (patientId, hiType, status, page) => {
    setIsHealthRecordsLoading(true);
    try {
      let url = `/api/v1/abdm/m2/records/${patientId}?page=${page - 1}&size=5&hiType=${hiType}`;

      if (status === "y" || status === "n") {
        url += `&abhaLinkedStatus=${status}`;
      }

      const res = await getRequest(url);
      if (res && res.status === 200 && res.response) {
        setHealthRecords(res.response.content || []);
        setRecordsTotalItems(res.response.totalElements || 0);
      } else {
        setHealthRecords([]);
        setRecordsTotalItems(0);
      }
    } catch (error) {
      console.error("Error fetching records:", error);
      setHealthRecords([]);
      setRecordsTotalItems(0);
    } finally {
      setIsHealthRecordsLoading(false);
    }
  };

  const handleViewRecords = async (patient) => {
    setSelectedPatient(patient);
    setViewRecords(true);
    setHealthRecords([]);
    setRecordsTotalItems(0);
    setRecordsCurrentPage(1);
    setSelectedRecordRefs([]);
    setSelectedLinkingStatus("");
    setRecordCounts({ totalRecords: 0, linkedCount: 0, notLinkedCount: 0 });

    try {
      const hiTypeRes = await getRequest("/master/fhir-hi-types/1");
      if (hiTypeRes && hiTypeRes.status === 200 && hiTypeRes.response) {
        setDocumentTypes(hiTypeRes.response);

        if (hiTypeRes.response.length > 0) {
          const firstTypeCode = hiTypeRes.response[0].hiTypeCode;
          setSelectedHiType(firstTypeCode);

          // Fetch both records and counts in parallel
          fetchPatientRecords(patient.id || patient.patientId, firstTypeCode, "", 1);
          fetchRecordCounts(patient.id || patient.patientId, firstTypeCode);
        }
      }
    } catch (error) {
      console.error("Error fetching hi-types:", error);
      Swal.fire("Error", "Failed to load document types.", "error");
    }
  };

  const handleHiTypeChange = (e) => {
    const newType = e.target.value;
    setSelectedHiType(newType);
    setRecordsCurrentPage(1);
    setSelectedRecordRefs([]);
    if (selectedPatient) {
      fetchPatientRecords(selectedPatient.id || selectedPatient.patientId, newType, selectedLinkingStatus, 1);
      fetchRecordCounts(selectedPatient.id || selectedPatient.patientId, newType);
    }
  };

  const handleApplyFilters = () => {
    setRecordsCurrentPage(1);
    setSelectedRecordRefs([]);
    if (selectedPatient) {
      fetchPatientRecords(selectedPatient.id || selectedPatient.patientId, selectedHiType, selectedLinkingStatus, 1);
    }
  };

  const handleResetFilters = () => {
    const firstType = documentTypes.length > 0 ? documentTypes[0].hiTypeCode : "";
    setSelectedHiType(firstType);
    setSelectedLinkingStatus("");
    setRecordsCurrentPage(1);
    setSelectedRecordRefs([]);
    if (selectedPatient) {
      fetchPatientRecords(selectedPatient.id || selectedPatient.patientId, firstType, "", 1);
      fetchRecordCounts(selectedPatient.id || selectedPatient.patientId, firstType);
    }
  };

  const handleRecordsPageChange = (newPage) => {
    setRecordsCurrentPage(newPage);
    setSelectedRecordRefs([]);
    if (selectedPatient && selectedHiType) {
      fetchPatientRecords(selectedPatient.id || selectedPatient.patientId, selectedHiType, selectedLinkingStatus, newPage);
    }
  };

  // --- Checkbox Toggle Handler ---
  const handleToggleRecordSelection = (refNo) => {
    setSelectedRecordRefs((prev) =>
      prev.includes(refNo) ? prev.filter((id) => id !== refNo) : [...prev, refNo]
    );
  };

  // --- Close ABDM HIE Details Popup with animation ---
  const closeHieDetailsModal = () => {
    if (!showHieDetailsModal) return;
    setHieModalClosing(true);
    setTimeout(() => {
      setShowHieDetailsModal(false);
      setHieModalClosing(false);
      setActiveViewRecordKey(null);
    }, 180);
  };

  // --- View ABDM HIE Details (for linked records) ---
  const handleViewHieDetails = async (record, event) => {
    const btnRect = event?.currentTarget?.getBoundingClientRect() || null;
    const recordKey = record.referenceNo || record.sourceId;

    setActiveViewRecordKey(recordKey);
    setHieModalClosing(false);
    setShowHieDetailsModal(true);
    setHieDetailsLoading(true);
    setHieDetails(null);
    setHieDetailsError(null);

    // Set an initial approximate position near the button before layout effect refines it
    if (btnRect) {
      const approxWidth = 470;
      const approxHeight = 330;
      let initLeft = btnRect.left - approxWidth - 16;
      if (initLeft < 16) initLeft = Math.max(16, btnRect.left - approxWidth / 2);
      let initTop = btnRect.top + btnRect.height / 2 - approxHeight / 2;
      initTop = Math.max(16, Math.min(initTop, window.innerHeight - approxHeight - 16));
      setHiePopupPos({
        top: initTop,
        left: initLeft,
        placement: "left",
        arrowOffset: 32,
        buttonRect: btnRect,
      });
    }

    try {
      const source = encodeURIComponent(record.source || "");
      const sourceId = encodeURIComponent(record.sourceId || "");
      const res = await getRequest(
        `/api/v1/abdm/m2/records/abdm-hie-details?source=${source}&sourceId=${sourceId}`
      );

      if (res && res.status === 200 && res.response) {
        setHieDetails(res.response);
      } else {
        setHieDetailsError(res?.message || "Failed to load HIE details.");
      }
    } catch (error) {
      setHieDetailsError(error.message || "An error occurred while fetching HIE details.");
    } finally {
      setHieDetailsLoading(false);
    }
  };

  // Calculate exact popup position near the clicked View button
  useLayoutEffect(() => {
    if (!showHieDetailsModal || !hiePopupPos.buttonRect || !hiePopupRef.current) return;

    const updatePosition = () => {
      const btnRect = hiePopupPos.buttonRect;
      const popup = hiePopupRef.current;
      if (!popup || !btnRect) return;

      const popRect = popup.getBoundingClientRect();
      const popW = popRect.width || 470;
      const popH = popRect.height || 330;
      const gap = 16;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let placement = "left";
      let top = btnRect.top + btnRect.height / 2 - popH / 2;
      let left = btnRect.left - popW - gap;

      // Prefer left of button; if no room, open below; then above; then right
      if (left < 16) {
        placement = "bottom";
        left = btnRect.left + btnRect.width / 2 - popW / 2;
        top = btnRect.bottom + gap;
      }

      if (placement === "bottom" && top + popH > vh - 16) {
        placement = "top";
        top = btnRect.top - popH - gap;
      }

      if ((placement === "top" || placement === "bottom") && top < 16) {
        if (btnRect.right + gap + popW < vw - 16) {
          placement = "right";
          left = btnRect.right + gap;
          top = btnRect.top + btnRect.height / 2 - popH / 2;
        } else {
          top = Math.max(16, Math.min(top, vh - popH - 16));
        }
      }

      left = Math.max(16, Math.min(left, vw - popW - 16));
      top = Math.max(16, Math.min(top, vh - popH - 16));

      // Position the arrow so it points directly at the button center
      let arrowOffset = 32;
      if (placement === "left" || placement === "right") {
        const btnCenterY = btnRect.top + btnRect.height / 2;
        arrowOffset = Math.max(24, Math.min(popH - 24, btnCenterY - top));
      } else {
        const btnCenterX = btnRect.left + btnRect.width / 2;
        arrowOffset = Math.max(28, Math.min(popW - 28, btnCenterX - left));
      }

      setHiePopupPos((prev) => {
        if (
          prev.top === top &&
          prev.left === left &&
          prev.placement === placement &&
          prev.arrowOffset === arrowOffset
        ) {
          return prev;
        }
        return { ...prev, top, left, placement, arrowOffset };
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [showHieDetailsModal, hiePopupPos.buttonRect, hieDetailsLoading, hieDetails, hieDetailsError, hieModalClosing]);

  // Close on Escape key
  useEffect(() => {
    if (!showHieDetailsModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeHieDetailsModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showHieDetailsModal]);

  const handleVerifyOtp = async () => { /* ... Existing logic ... */ };
  const handleRaiseConsent = async (e) => { /* ... Existing logic ... */ };
  const handleCheckConsentStatus = async (consentId) => { /* ... Existing logic ... */ };
  const handleFetchRecords = async (consent) => { /* ... Existing logic ... */ };

  // Animation styles for anchored popup
  const popupAnimationName =
    hiePopupPos.placement === "left"
      ? "hiePopInFromRight"
      : hiePopupPos.placement === "right"
      ? "hiePopInFromLeft"
      : hiePopupPos.placement === "bottom"
      ? "hiePopInFromTop"
      : "hiePopInFromBottom";

  return (
    <div className="abdm-container">
      {/* Styles for anchored popup & linking animation */}
      <style>{`
        @keyframes hiePopInFromRight {
          0% { opacity: 0; transform: translateX(22px) scale(0.92); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes hiePopInFromLeft {
          0% { opacity: 0; transform: translateX(-22px) scale(0.92); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes hiePopInFromTop {
          0% { opacity: 0; transform: translateY(-18px) scale(0.92); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes hiePopInFromBottom {
          0% { opacity: 0; transform: translateY(18px) scale(0.92); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes hiePopOut {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.92); }
        }
        @keyframes hieRowFadeUp {
          0% { opacity: 0; transform: translateY(7px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes hieSpinnerPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.09); opacity: 0.85; }
        }
        @keyframes hieLinkGlow {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.55); }
          70% { box-shadow: 0 0 0 8px rgba(37, 99, 235, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }
        @keyframes hieArrowDot {
          0%, 100% { transform: scale(1); opacity: 0.95; }
          50% { transform: scale(1.35); opacity: 0.55; }
        }
        .btn-linked-active {
          background-color: #2563eb !important;
          border-color: #2563eb !important;
          color: #fff !important;
          animation: hieLinkGlow 1.6s infinite;
          position: relative;
        }
        .hie-anchored-popup {
          position: fixed;
          width: 470px;
          max-width: calc(100vw - 32px);
          background: #ffffff;
          border-radius: 14px;
          border: 1px solid #dbeafe;
          box-shadow: 0 18px 45px -10px rgba(15, 23, 42, 0.28), 0 0 0 1px rgba(37, 99, 235, 0.08);
          z-index: 1050;
          overflow: visible;
        }
        .hie-popup-card {
          border-radius: 14px;
          overflow: hidden;
          background: #fff;
          transform-origin: center;
        }
        .hie-popup-arrow {
          position: absolute;
          width: 15px;
          height: 15px;
          background: #ffffff;
          transform: rotate(45deg);
          z-index: -1;
        }
        .hie-popup-arrow.arrow-left {
          right: -8px;
          border-top: 1px solid #dbeafe;
          border-right: 1px solid #dbeafe;
          box-shadow: 3px -3px 8px rgba(15, 23, 42, 0.06);
        }
        .hie-popup-arrow.arrow-right {
          left: -8px;
          border-bottom: 1px solid #dbeafe;
          border-left: 1px solid #dbeafe;
          box-shadow: -3px 3px 8px rgba(15, 23, 42, 0.06);
        }
        .hie-popup-arrow.arrow-bottom {
          top: -8px;
          border-top: 1px solid #dbeafe;
          border-left: 1px solid #dbeafe;
          box-shadow: -3px -3px 8px rgba(15, 23, 42, 0.06);
        }
        .hie-popup-arrow.arrow-top {
          bottom: -8px;
          border-bottom: 1px solid #dbeafe;
          border-right: 1px solid #dbeafe;
          box-shadow: 3px 3px 8px rgba(15, 23, 42, 0.06);
        }
        .hie-arrow-dot {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.18);
          animation: hieArrowDot 1.4s ease-in-out infinite;
        }
        .hie-detail-row {
          animation: hieRowFadeUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .hie-detail-text {
          font-size: 15px;
          line-height: 1.55;
          color: #1e293b;
        }
        .hie-id-text {
          font-size: 15px;
          line-height: 1.55;
          color: #1e293b;
        }
      `}</style>

      {popupMessage && (
        <Popup
          message={popupMessage.message}
          type={popupMessage.type}
          onClose={popupMessage.onClose}
        />
      )}

      {/* Top Header Block */}
      <div className="abdm-header">
        <div className="abdm-title-area">
          <h2>Ayushman Bharat Digital Mission (ABDM)</h2>
          <p>Milestone 2 & 3 integration • Patient Health Records (PHR) Linking & Consent Manager</p>
        </div>

        {/* Demo Mode Switch */}
        <div className="demo-toggle-wrapper">
          <span className="demo-toggle-label">
            {isDemoMode ? (
              <span className="text-warning"><i className="icofont-warning-alt me-1" /> DEMO/MOCK MODE ACTIVE</span>
            ) : (
              <span className="text-success"><i className="icofont-check-circled me-1" /> LIVE GATEWAY SYSTEM</span>
            )}
          </span>
          <div className="form-check form-switch mb-0">
            <input className="form-check-input" type="checkbox" id="demoModeSwitch" checked={isDemoMode} onChange={(e) => setIsDemoMode(e.target.checked)} />
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="abdm-tabs-nav">
        <button className={`abdm-tab-btn ${activeTab === "linking" ? "active" : ""}`} onClick={() => setActiveTab("linking")}>
          <i className="icofont-link" /> Care Context Linking (HIP)
        </button>
        <button className={`abdm-tab-btn ${activeTab === "consent" ? "active" : ""}`} onClick={() => setActiveTab("consent")}>
          <i className="icofont-checked" /> Consent & HIU Manager
        </button>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(255, 255, 255, 0.7)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}></div>
          <span className="mt-3 fw-bold text-dark">Processing ABDM Request...</span>
        </div>
      )}

      {/* TAB 1: CARE CONTEXT LINKING PANEL */}
      {activeTab === "linking" && (
        <div className="abdm-panel">

          <div className="abdm-card mb-3">
            <div className="subTitle"><h4><i className="icofont-search-user text-primary"></i> Search Patient - ABDM Care Context Linking</h4></div>

            <form onSubmit={handleSearchPatient} className="mb-4">
              <div className="row g-3 align-items-end">
                <div className="col-md-3">
                  <label className="form-label fw-bold">Mobile No.</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Mobile No."
                    value={searchMobile}
                    onChange={(e) => setSearchMobile(e.target.value.replace(/\D/g, ""))}
                    maxLength={10}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-bold">Patient Name</label>
                  <input type="text" className="form-control" placeholder="Enter Patient Name" value={searchName} onChange={(e) => setSearchName(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-bold">UHID No.</label>
                  <input type="text" className="form-control" placeholder="Enter UHID" value={searchUhid} onChange={(e) => setSearchUhid(e.target.value)} />
                </div>
                <div className="col-md-3 d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={isSearching}>
                    {isSearching ? <><span className="spinner-border spinner-border-sm me-1"></span> Searching...</> : <><i className="fa fa-search me-1"></i> <span>Search</span></>}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleResetSearch}>
                    <i className="fa fa-refresh me-1"></i><span>Reset</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="subTitle"><h4>Patient Search Results</h4></div>

            <div className="abdm-table-wrapper" style={{ position: "relative", minHeight: "200px" }}>
              {isTableLoading && (
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(255, 255, 255, 0.7)", zIndex: 10, display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              )}

              <table className="abdm-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>UHID No.</th>
                    <th>Age / Gender</th>
                    <th className="text-center">ABHA Status</th>
                    <th className="text-center">ABHA Number</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((patient) => (
                    <tr key={patient.id}>
                      <td>{patient.fullName}</td>
                      <td>{patient.uhidNo}</td>
                      <td>{patient.patientAge} / {patient.gender}</td>
                      <td className="text-center">
                        {patient.isPatientAbhaLinked ? <span className="status-tag linked">Linked</span> : <span className="status-tag unlinked">Not Linked</span>}
                      </td>
                      <td className="text-center">{patient.patientAbhaId ? patient.patientAbhaId : <span className="text-muted">-</span>}</td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-primary" title="View Records" onClick={() => handleViewRecords(patient)}>View Records</button>
                      </td>
                    </tr>
                  ))}
                  {searchResults.length === 0 && !isTableLoading && (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">{isSearching ? "Searching..." : "No patients found. Try searching to see results."}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalResults > 0 && (
              <div className="mt-3">
                <Pagination totalItems={totalResults} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={handlePageChange} />
              </div>
            )}
          </div>

          {viewRecords && (
            <>
              <div className="abdm-card">
                <div className="subTitle">
                  <h4><i className="icofont-prescription text-success-"></i> Patient Health Records - ABDM</h4>
                </div>

                <section className="patient-card">
                  <div className="patient-header">
                    <h4>{selectedPatient?.fullName || "N/A"}</h4>
                    <p>UHID NO.: <strong> {selectedPatient?.uhidNo || "N/A"}</strong></p>
                  </div>
                  <div className="details-grid grid-col-3">
                    <div className="detail-item">
                      <span className="detail-label">GENDER & AGE</span>
                      <span className="detail-value">{selectedPatient?.gender}, {selectedPatient?.patientAge}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">MOBILE NO.</span>
                      <span className="detail-value">{selectedPatient?.patientMobileNumber || "N/A"}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">ABHA NUMBER</span>
                      <span className="detail-value">{selectedPatient?.patientAbhaId || "-"}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">ABHA STATUS</span>
                      <span className="detail-value" style={{ color: selectedPatient?.isPatientAbhaLinked ? "#059669" : "#dc2626" }}>
                        {selectedPatient?.isPatientAbhaLinked ? "✓ Verified ABHA Link" : "✗ Not Linked"}
                      </span>
                    </div>
                    <div className="detail-item col-span-2">
                      <span className="detail-label">ABHA ADDRESS</span>
                      <span className="detail-value">{selectedPatient?.patientAbhaAddress || "-"}</span>
                    </div>
                  </div>
                </section>

                {/* Summary Cards with Individual Loaders */}
                <section className="summaryGrid mb-4" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                  <div className="summaryCard total">
                    <div className="d-flex align-items-center gap-1">
                      <div className="card-icon"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></svg></div>
                      <div><p>Total Records</p><span>All records</span></div>
                    </div>
                    {isCountsLoading ? (
                      <div className="d-flex align-items-center" style={{ height: "40px" }}>
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                      </div>
                    ) : (
                      <h2>{recordCounts.totalRecords}</h2>
                    )}
                  </div>
                  <div className="summaryCard linked">
                    <div className="d-flex align-items-center gap-1">
                      <div className="card-icon"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72" /><path d="m9 12 2 2 4-4" /></svg></div>
                      <div><p>Linked</p><span>Successfully linked</span></div>
                    </div>
                    {isCountsLoading ? (
                      <div className="d-flex align-items-center" style={{ height: "40px" }}>
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                      </div>
                    ) : (
                      <h2>{recordCounts.linkedCount}</h2>
                    )}
                  </div>
                  <div className="summaryCard not-linked">
                    <div className="d-flex align-items-center gap-1">
                      <div className="card-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></svg></div>
                      <div><p>Not Linked</p><span>Pending linkage</span></div>
                    </div>
                    {isCountsLoading ? (
                      <div className="d-flex align-items-center" style={{ height: "40px" }}>
                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                      </div>
                    ) : (
                      <h2>{recordCounts.notLinkedCount}</h2>
                    )}
                  </div>
                </section>

                <div className="subTitle">
                  <h4><i className="fa fa-filter text-primary"></i> Filter Health Records</h4>
                </div>

                <div className="mb-4">
                  <div className="row g-3 align-items-end mb-3">
                    <div className="col-md-3">
                      <label className="form-label fw-bold">Document Type</label>
                      <select className="form-select" value={selectedHiType} onChange={handleHiTypeChange}>
                        {documentTypes.map((type) => (
                          <option key={type.id} value={type.hiTypeCode}>{type.hiTypeName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-bold">Linking Status</label>
                      <select className="form-select" value={selectedLinkingStatus} onChange={(e) => setSelectedLinkingStatus(e.target.value)}>
                        <option value="">All</option>
                        <option value="y">Linked</option>
                        <option value="n">Not Linked</option>
                      </select>
                    </div>
                    <div className="col-md-3 d-flex gap-2">
                      <button className="btn btn-primary" onClick={handleApplyFilters}>
                        <i className="fa fa-filter"></i><span> Apply Filters</span>
                      </button>
                      <button className="btn btn-secondary" onClick={handleResetFilters}>
                        <i className="fa fa-refresh me-1"></i><span> Reset Filters</span>
                      </button>
                    </div>
                  </div>

                  <div className="filterRecords mb-2">
                    <span>{recordsTotalItems} records found</span>
                  </div>

                  <div className="abdm-table-wrapper mb-3" style={{ position: "relative", minHeight: "200px" }}>
                    {isHealthRecordsLoading && (
                      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(255, 255, 255, 0.7)", zIndex: 10, display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <div className="spinner-border text-primary" role="status"></div>
                      </div>
                    )}

                    <table className="abdm-table">
                      <thead>
                        <tr>
                          <th className="text-center" style={{ width: "75px" }}>Select</th>
                          <th>Document Type / Reference No.</th>
                          <th>Order Date</th>
                          <th className="text-center">Status</th>
                          <th>Linked Date</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {healthRecords.length > 0 ? (
                          healthRecords.map((record, index) => {
                            const recordKey = record.referenceNo || record.sourceId;
                            const isActiveViewBtn =
                              showHieDetailsModal &&
                              !hieModalClosing &&
                              activeViewRecordKey === recordKey;

                            return (
                              <tr key={index}>
                                <td className="text-center">
                                  <div className="form-check">
                                    <input
                                      className="form-check-input"
                                      type="checkbox"
                                      checked={selectedRecordRefs.includes(record.referenceNo)}
                                      disabled={record.abhaLinkedStatus === "Y"}
                                      onChange={() => handleToggleRecordSelection(record.referenceNo)}
                                    />
                                  </div>
                                </td>
                                <td>
                                  <div className="refDetails">
                                    <p>{documentTypes.find((t) => t.hiTypeCode === record.documentType)?.hiTypeName || record.documentType}</p>
                                    <span>{record.referenceNo}</span>, <span> {record.departmentName}</span>
                                  </div>
                                </td>
                                <td>{formatRecordDate(record.orderDate)}</td>
                                <td className="text-center">
                                  {record.abhaLinkedStatus === "Y" ? (
                                    <span className="status-tag linked">Linked</span>
                                  ) : (
                                    <span className="status-tag unlinked">Not Linked</span>
                                  )}
                                </td>
                                <td>{record.abhaLinkedStatus === "Y" ? formatRecordDate(record.abhaLinkedDate) : "--"}</td>
                                <td className="text-center">
                                  <button
                                    className={`btn btn-sm ${isActiveViewBtn ? "btn-linked-active" : "btn-outline-primary"}`}
                                    title={record.abhaLinkedStatus === "Y" ? "View Records" : "Link Records"}
                                    disabled={linkingRowId === record.sourceId}
                                    onClick={(e) => {
                                      if (record.abhaLinkedStatus === "Y") {
                                        if (isActiveViewBtn) {
                                          closeHieDetailsModal();
                                        } else {
                                          handleViewHieDetails(record, e);
                                        }
                                      } else {
                                        handleLinkSingleRecord(record);
                                      }
                                    }}
                                  >
                                    {linkingRowId === record.sourceId ? (
                                      <span className="spinner-border spinner-border-sm"></span>
                                    ) : record.abhaLinkedStatus === "Y" ? (
                                      "View"
                                    ) : (
                                      "Link"
                                    )}
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          !isHealthRecordsLoading && (
                            <tr>
                              <td colSpan="6" className="text-center py-4 text-muted">No records found for the selected Document Type.</td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>

                  {recordsTotalItems > 0 && (
                    <div className="mt-3">
                      <Pagination totalItems={recordsTotalItems} itemsPerPage={5} currentPage={recordsCurrentPage} onPageChange={handleRecordsPageChange} />
                    </div>
                  )}

                  {/* Link Selected Button */}
                  <div className="d-flex justify-content-end mt-3">
                    <button
                      className="btn-abdm btn-abdm-primary"
                      disabled={selectedRecordRefs.length === 0 || isLinkingSelected}
                      onClick={handleInitiateLinking}
                    >
                      {isLinkingSelected ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span> Linking...</>
                      ) : (
                        <><i className="icofont-link"></i> Link Selected Records to ABHA</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* POPUPS AND OTHER HIDDEN SECTIONS REMAIN SAME */}
          {showSuccessLinked && (
            <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: "1040" }}>
              <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h4 className="modal-title">Care Context Linking Details</h4>
                    <button type="button" className="btn-close" onClick={() => setShowSuccessLinked(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="viewTable">
                      <table>
                        <tbody>
                          <tr><td>Patient Name</td><td><span>{selectedPatient?.fullName || "N/A"}</span></td></tr>
                          <tr><td>Linking Status</td><td><span style={{ color: "#059669" }}>✓ Successfully Linked</span></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowSuccessLinked(false)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showFailedLinked && (
            <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: "1040" }}>
              <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h4 className="modal-title">Care Context Linking Details</h4>
                    <button type="button" className="btn-close" onClick={() => setShowFailedLinked(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="viewTable">
                      <table>
                        <tbody>
                          <tr><td>Patient Name</td><td><span>{selectedPatient?.fullName || "N/A"}</span></td></tr>
                          <tr><td>Linking Status</td><td><span style={{ color: "#dc2626" }}>❌ Failed</span></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm">Cancel</button>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowFailedLinked(false)}>↻ Retry Linking</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ABDM HIE DETAILS ANCHORED POPUP (opens near clicked View button) */}
          {showHieDetailsModal && (
            <>
              {/* Subtle transparent backdrop to capture outside clicks */}
              <div
                onClick={closeHieDetailsModal}
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(15, 23, 42, 0.08)",
                  zIndex: 1049,
                  opacity: hieModalClosing ? 0 : 1,
                  transition: "opacity 0.18s ease",
                }}
              />

              <div
                ref={hiePopupRef}
                className="hie-anchored-popup"
                style={{
                  top: `${hiePopupPos.top}px`,
                  left: `${hiePopupPos.left}px`,
                  opacity: hieModalClosing ? 0 : 1,
                  transform: hieModalClosing ? "scale(0.92)" : "scale(1)",
                  transition: "opacity 0.18s ease, transform 0.18s ease",
                }}
              >
                {/* Pointer arrow linked to the View button */}
                <div
                  className={`hie-popup-arrow ${
                    hiePopupPos.placement === "left"
                      ? "arrow-left"
                      : hiePopupPos.placement === "right"
                      ? "arrow-right"
                      : hiePopupPos.placement === "bottom"
                      ? "arrow-bottom"
                      : "arrow-top"
                  }`}
                  style={
                    hiePopupPos.placement === "left" || hiePopupPos.placement === "right"
                      ? { top: `${hiePopupPos.arrowOffset - 7}px` }
                      : { left: `${hiePopupPos.arrowOffset - 7}px` }
                  }
                />

                {/* Animated glowing dot on the arrow tip to visually link with button */}
                <div
                  className="hie-arrow-dot"
                  style={
                    hiePopupPos.placement === "left"
                      ? { right: "-4px", top: `${hiePopupPos.arrowOffset - 4}px` }
                      : hiePopupPos.placement === "right"
                      ? { left: "-4px", top: `${hiePopupPos.arrowOffset - 4}px` }
                      : hiePopupPos.placement === "bottom"
                      ? { top: "-4px", left: `${hiePopupPos.arrowOffset - 4}px` }
                      : { bottom: "-4px", left: `${hiePopupPos.arrowOffset - 4}px` }
                  }
                />

                <div
                  className="hie-popup-card"
                  style={{
                    animation: hieModalClosing
                      ? "hiePopOut 0.18s ease forwards"
                      : `${popupAnimationName} 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards`,
                  }}
                >
                  {/* Top accent gradient bar */}
                  <div
                    style={{
                      height: "4px",
                      background: "linear-gradient(90deg, #2563eb 0%, #0ea5e9 55%, #10b981 100%)",
                    }}
                  />

                  {/* Header */}
                  <div
                    className="d-flex align-items-center justify-content-between px-3 py-2"
                    style={{
                      borderBottom: "1px solid #eff6ff",
                      background: "linear-gradient(180deg, #f8fbff 0%, #ffffff 100%)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="d-inline-flex align-items-center justify-content-center"
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "9px",
                          background: "#eff6ff",
                          color: "#2563eb",
                          fontSize: "18px",
                        }}
                      >
                        <i className="icofont-link" />
                      </span>
                      <h6 className="mb-0 fw-bold" style={{ color: "#0f172a", fontSize: "17px" }}>
                        ABDM HIE Request Details
                      </h6>
                    </div>
                    <button
                      type="button"
                      className="btn-close"
                      style={{ fontSize: "12px" }}
                      onClick={closeHieDetailsModal}
                      aria-label="Close"
                    />
                  </div>

                  {/* Body */}
                  <div className="p-3" style={{ maxHeight: "72vh", overflowY: "auto" }}>
                    {hieDetailsLoading && (
                      <div className="d-flex flex-column align-items-center justify-content-center py-4">
                        <div className="position-relative d-flex align-items-center justify-content-center">
                          <div
                            className="spinner-border text-primary"
                            role="status"
                            style={{
                              width: "3.3rem",
                              height: "3.3rem",
                              borderWidth: "0.34rem",
                              animation:
                                "spinner-border .85s linear infinite, hieSpinnerPulse 1.3s ease-in-out infinite",
                            }}
                          >
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          <span
                            style={{
                              position: "absolute",
                              width: "0.6rem",
                              height: "0.6rem",
                              borderRadius: "50%",
                              background: "#2563eb",
                            }}
                          />
                        </div>
                        <p className="mt-3 mb-0 fw-semibold text-muted" style={{ fontSize: "15px" }}>
                          Fetching ABDM HIE details...
                        </p>
                      </div>
                    )}

                    {!hieDetailsLoading && hieDetailsError && (
                      <div className="alert alert-danger mb-0 py-2" style={{ fontSize: "15px" }}>
                        {hieDetailsError}
                      </div>
                    )}

                    {!hieDetailsLoading && !hieDetailsError && hieDetails && (
                      <div>
                        {/* IDs block */}
                        <div
                          className="p-3 rounded-3 mb-2 hie-detail-row"
                          style={{
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            animationDelay: "0.03s",
                          }}
                        >
                          <p className="mb-2 hie-id-text">
                            <strong style={{ color: "#000" }}>Transaction ID:</strong>{" "}
                            <span className="fw-bold" style={{ color: "#000" }}>
                              {hieDetails.transactionId || "-"}
                            </span>
                          </p>
                          <p className="mb-2 hie-id-text">
                            <strong>Request ID:</strong> {hieDetails.requestId || "-"}
                          </p>
                          <p className="mb-0 hie-id-text">
                            <strong>Consent ID:</strong> {hieDetails.consentId || "-"}
                          </p>
                        </div>

                        {/* Line break divider */}
                        <hr className="my-3" style={{ opacity: 0.25 }} />

                        {/* Patient details block */}
                        <div className="hie-detail-row" style={{ animationDelay: "0.09s" }}>
                          <p className="mb-2 hie-detail-text">
                            <strong>Patient Name:</strong> {hieDetails.patientName || "-"}
                          </p>
                        </div>
                        <div className="hie-detail-row" style={{ animationDelay: "0.14s" }}>
                          <p className="mb-2 hie-detail-text">
                            <strong>Document Type:</strong> {hieDetails.hiType || "-"}
                          </p>
                        </div>
                        <div className="hie-detail-row" style={{ animationDelay: "0.19s" }}>
                          <p className="mb-2 hie-detail-text d-flex align-items-center gap-2">
                            <span>
                              <strong>Transfer Status:</strong> {hieDetails.status || "-"}
                            </span>
                            <span
                              style={{
                                color: "#059669",
                                fontWeight: "bold",
                                fontSize: "1.2rem",
                                lineHeight: 1,
                              }}
                              aria-label="delivered"
                            >
                              ✔
                            </span>
                          </p>
                        </div>
                        <div className="hie-detail-row" style={{ animationDelay: "0.24s" }}>
                          <p className="mb-0 hie-detail-text">
                            <strong>Transfer Date &amp; Time:</strong>{" "}
                            {formatDateTimeForDisplay(hieDetails.deliverAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div
                    className="d-flex justify-content-end px-3 py-2"
                    style={{ borderTop: "1px solid #f1f5f9", background: "#fafcff" }}
                  >
                    <button
                      className="btn btn-secondary px-3 py-1"
                      style={{ fontSize: "14.5px", fontWeight: 500 }}
                      onClick={closeHieDetailsModal}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="grid-layout" style={{ display: "none" }}>
            {/* Old hidden screen */}
          </div>
        </div>
      )}

      {/* TAB 2: CONSENT REQUEST MANAGER (HIU) */}
      {activeTab === "consent" && (
        <div className="abdm-panel">
          <div className="grid-layout">
            {/* Create Consent Request Form */}
            <div className="abdm-card">
              <h5 className="abdm-card-title"><i className="icofont-checked text-primary" /> Request Patient Consent</h5>
              <form onSubmit={handleRaiseConsent}>
                <div className="form-group-custom">
                  <label htmlFor="consentAbhaInput">Patient ABHA Address ID</label>
                  <input type="text" id="consentAbhaInput" className="input-custom" placeholder="patient@abdm" value={consentForm.abhaAddress} onChange={(e) => setConsentForm((prev) => ({ ...prev, abhaAddress: e.target.value }))} required />
                </div>
                <div className="form-group-custom">
                  <label htmlFor="consentPurpose">Purpose of Access</label>
                  <select id="consentPurpose" className="input-custom" value={consentForm.purpose} onChange={(e) => setConsentForm((prev) => ({ ...prev, purpose: e.target.value }))}>
                    <option value="REFERRAL">Referral (General Practice)</option>
                    <option value="CARE_MANAGEMENT">Chronic Care Management</option>
                    <option value="SELF_REQUEST">Patient Self-Request</option>
                    <option value="EMERGENCY">Emergency Treatment</option>
                  </select>
                </div>
                <button type="submit" className="btn-abdm btn-abdm-primary w-100 mt-2"><i className="icofont-check" /> Send Consent Request via Gateway</button>
              </form>
            </div>
            <div className="abdm-card">
              <h5 className="abdm-card-title"><i className="icofont-list text-success" /> Active Consent Requests Tracker</h5>
              <div className="abdm-table-wrapper">
                <table className="abdm-table">
                  <thead><tr><th>Request ID</th><th>Patient ABHA</th><th>Consent Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {consentsList.map((c) => (
                      <tr key={c.consentRequestId}>
                        <td><strong>{c.consentRequestId}</strong></td>
                        <td>{c.abhaAddress}</td>
                        <td><span className={`status-tag ${c.status.toLowerCase()}`}>{c.status}</span></td>
                        <td>
                          <button className="btn btn-sm btn-primary" onClick={() => handleFetchRecords(c)}><i className="icofont-eye" /> Fetch & View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECURE LINKING OTP CONFIRMATION MODAL */}
      {showOtpModal && (
        <div className="clinical-viewer-overlay" style={{ zIndex: 1100 }}>
          <div className="clinical-viewer-modal" style={{ maxWidth: "450px" }}>
            <div className="viewer-header">
              <h4>Patient Consent Verification</h4>
              <button className="btn-close-viewer" onClick={() => setShowOtpModal(false)}>×</button>
            </div>
            <div className="viewer-body bg-white text-center">
              <div className="mb-4">
                <i className="icofont-lock text-warning" style={{ fontSize: "3.5rem" }} />
                <h5 className="mt-3 fw-bold">Enter Linking Authentication OTP</h5>
                {isDemoMode && <div className="alert alert-info py-2 small">Demo Mode Key: <strong>123456</strong></div>}
              </div>
              <div className="form-group-custom">
                <input type="text" maxLength="6" className="input-custom text-center fw-bold fs-4" style={{ letterSpacing: "8px" }} placeholder="000000" value={otpValue} onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))} />
              </div>
              <div className="d-flex gap-2 mt-4">
                <button className="btn-abdm btn-abdm-secondary flex-grow-1" onClick={() => setShowOtpModal(false)}>Cancel</button>
                <button className="btn-abdm btn-abdm-primary flex-grow-1" onClick={handleVerifyOtp}>Confirm OTP</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLINICAL DATA VIEWER OVERLAY MODAL */}
      {showClinicalViewer && activeClinicalRecord && (
        <div className="clinical-viewer-overlay">
          <div className="clinical-viewer-modal">
            <div className="viewer-header">
              <h4>Decrypted Clinical Artifact Record</h4>
              <button className="btn-close-viewer" onClick={() => setShowClinicalViewer(false)}>×</button>
            </div>
            <div className="viewer-body">
              <div className="record-section-title">Clinical Indication & Diagnosis</div>
              <div className="glass-card mb-4 bg-white p-3 border rounded">
                <p className="text-dark mb-0">{activeClinicalRecord.diagnosis}</p>
              </div>
            </div>
            <div className="viewer-header justify-content-end">
              <button className="btn-abdm btn-abdm-primary" onClick={() => setShowClinicalViewer(false)}>Close Viewer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AbdmMilestone2;