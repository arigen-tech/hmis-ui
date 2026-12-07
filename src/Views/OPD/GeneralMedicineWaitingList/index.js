import { useState, useEffect, useRef } from "react";
import placeholderImage from "../../../assets/images/placeholder.jpg";
import OTDashboard from "./OTDashboard";
import InvestigationModal from "./InvestigationModal";
import TreatmentModal from "./TreatmentModal";
import ClinicalHistoryPopup from "./ClinicalHistoryPopup";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import OBGDetails from "../OBGDetails";
import EarExamination from "../EarExamination";
import GynaMaster from "../GynaMaster";
import Dental from "../Dental";
import Psychiatrist from "../Psychiatrist";
import VisitSummaryStats from "../../../Components/VisitSummaryStats";

import {
  OPD_TEMPLATE,
  OPD_TREATMENT_TEMPLATE_GET_ALL,
  MAS_INVESTIGATION,
  MAS_INVESTIGATION_UNIQUE_TYPES,
  OPD_PATIENT,
  MAS_DRUG_MAS,
  DRUG_TYPE,
  DOCTOR,
  DOCTOR_BY_DEPARTMENT,
  MASTERS,
  MAS_FREQUENCY,
  MAS_FREQUENCY_GET_ALL,
  GET_WAITING_LIST,
  MAS_WARD_CATEGORY_GET_ALL,
  WARD_DEPARTMENT_GET_ALL_BY_CATEGORY,
  PATIENT_ACTIVE_VISIT_SEARCH,
  PATIENT_UPDATE_STATUS,
  PATIENT_OPD_BY_VISIT,
  OPD_TEMPLATE_GET_ALL_INVESTIGATIONS_TEMPLATES,
  OPD_CREATE_PATIENT_DETAILS,
  OPTH_MAS_DISTANCE_VISION,
  OPTH_MAS_NEAR_VISION,
  GET_PREVIOUS_OPD_VISIT_HISTORY,
  GET_PATIENT_PRESCRIPTION_DETAILS,
  MAS_BED_COUNT,
  ALL_REPORTS,
  GET_PREVIOUS_OPD_VITALS_DETAILS_HISTORY,
  GET_PREVIOUS_OPD_PSYCHIATRIST_DETAILS_HISTORY,
  GET_ALL_ITEMS_BY_NAME,
  GET_ITEM_DETAILS_BY_ID,
  REQUEST_PARAM_HOSPITAL_ID,
  REQUEST_PARAM_KEYWORD,
  REQUEST_PARAM_PAGE,
  REQUEST_PARAM_SECTION_CODE,
  REQUEST_PARAM_REQUESTED_DEPT_ID,
  REQUEST_PARAM_SIZE,
  DISPENSARY_DEPARTMENT_ID,
  SECTION_CODE_FOR_DRUGS,
  MAS_WARD_GET_BY_ID,
  MAS_WARDS_GET_BY_ID,
  OPHTHALMOLOGY_DEPARTMENT_CODE,
  OBG_DEPARTMENT_CODE,
  ENT_DEPARTMENT_CODE,
  DENTAL_DEPARTMENT_CODE,
  OPD_CASE_SHEET_REPORT,
  MAS_OPERATION_THEATRE_GET_ALL,
  MAS_SURGERY_GET_ALL,
  MAS_SURGERY_GET_BY_LEVEL,
  CHECK_DAY_AVAILABLE_VALIDITY,
  LAB_INVESTIGATIONS_REPORT_ALL_URL,
  PACS_STUDY_LIST_GET_API,
  ALL_DEPARTMENT,
  DOCTOR_BY_SPECIALITY,
  OPD_SOURCE_TYPE,
} from "../../../config/apiConfig";
import {
  getRequest,
  putRequest,
  postRequest,
} from "../../../service/apiService";
import Popup from "../../../Components/popup";
import DuplicatePopup from "../GeneralMedicineWaitingList/DuplicatePopup";
import MasFamilyModel from "./FamilyHistryModel";
import Pagination, {
  DEFAULT_ITEMS_PER_PAGE,
} from "../../../Components/Pagination";
import OpdVision from "../OpdVision";
import {
  CANCEL_PATIENT_CONFIRM,
  CANCEL_PATIENT_CONFIRMATION,
  FLAG,
} from "../../../config/constants";
import { data } from "react-router-dom";
import PregnancySection from "../Pregnancy";
import LabInvestigationsHistoryTable from "./LabInvestigationsHistoryTable";
import RadiologyHistoryTable from "./RadiologyHistoryTable";



const INDENT_SAVE_TITLE = "OPD Case Sheet";
const INDENT_SAVE_FILE_NAME = "OPD_case_sheet.pdf";

const START_CONSULTATION_VISIT_STATUS = "i";

const GeneralMedicineWaitingList = () => {
  const [searchFilters, setSearchFilters] = useState({
    doctorList: "",
    mobileNo: "",
    patientName: "",
  });

  const userId =
    localStorage.getItem("userId") || sessionStorage.getItem("userId");

  const [waitingList, setWaitingList] = useState([]);

  const [selectedOT, setSelectedOT] = useState("");
  const [surgeryDate, setSurgeryDate] = useState("");
  const [surgeryTime, setSurgeryTime] = useState("");

  const [otOptions, setOtOptions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [doctorData, setDoctorData] = useState([]);
  const [opdVitalsData, setOpdVitalsData] = useState([]);
  const [duplicateItems, setDuplicateItems] = useState([]);
  const [showDuplicatePopup, setShowDuplicatePopup] = useState(false);
  const [vitalsAvailable, setVitalsAvailable] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [selectedTreatmentTemplateIds, setSelectedTreatmentTemplateIds] =
    useState(new Set());
  const [opdTemplateData, setOpdTemplateData] = useState([]);
  const [selectedTreatmentTemplateId, setSelectedTreatmentTemplateId] =
    useState("Select..");
  const [treatmentTemplateLoading, setTreatmentTemplateLoading] =
    useState(false);
  const tableContainerRef = useRef(null);
  const [activeDrugNameDropdown, setActiveDrugNameDropdown] = useState(null);
  const drugNameDropdownClickedRef = useRef(false);
  const [allFrequencies, setAllFrequencies] = useState([]);
  const initialDataLoadedRef = useRef(false);
  const opdTemplateLoadedRef = useRef(false);
  const frequencyLoadedRef = useRef(false);
  const wardCategoryLoadedRef = useRef(false);
  const investigationTypeLoadedRef = useRef(false);
  const distanceVisionLoadedRef = useRef(false);
  const nearVisionLoadedRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [icdDropdown, setIcdDropdown] = useState([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(false);
  const [search, setSearch] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [showModelPopup, setModelShowPopup] = useState(false);
  const [popupType, setPopupType] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const dropdownRef = useRef(null);
  const surgeryDataFetchedRef = useRef(false);
  const [surgeryStartTime, setSurgeryStartTime] = useState("");
  const [surgeryEndTime, setSurgeryEndTime] = useState("");

  const [doctorRemarksText, setDoctorRemarksText] = useState("");
  const [labFlag, setLabFlag] = useState("");
  const [radioFlag, setRadioFlag] = useState("");

  const [drugDropdown, setDrugDropdown] = useState([]);
  const [drugSearch, setDrugSearch] = useState([]);
  const [drugPage, setDrugPage] = useState(0);
  const [drugLastPage, setDrugLastPage] = useState(true);
  const [activeDrugDropdown, setActiveDrugDropdown] = useState(null);
  const drugDebounceRef = useRef([]);
  const drugDropdownRef = useRef(null);
  const visionRef = useRef();
  const earExaminationRef = useRef();
  const pregnancyRef = useRef();
  const dentalRef = useRef();
  const departmentName =
    localStorage.getItem("departmentName") ||
    sessionStorage.getItem("departmentName") ||
    "";
  const loggedInDepartmentId =
    sessionStorage.getItem("departmentId") ||
    localStorage.getItem("departmentId") ||
    "";

  const loggedInDepartmentCode =
    sessionStorage.getItem("departmentCode") ||
    localStorage.getItem("departmentCode") ||
    "";

  const isOphthalmologyDepartment =
    loggedInDepartmentCode === OPHTHALMOLOGY_DEPARTMENT_CODE;
  const isObgynDepartment = loggedInDepartmentCode === OBG_DEPARTMENT_CODE;
  const isEntDepartment = loggedInDepartmentCode === ENT_DEPARTMENT_CODE;
  const isDentalDepartment = loggedInDepartmentCode === DENTAL_DEPARTMENT_CODE;
  const searchTimeoutRef = useRef(null);
  const debounceRef = useRef({});

  const [wardCategory, setWardCategory] = useState("");
  const [wardCategories, setWardCategories] = useState([]);

  const [admissionCareLevel, setAdmissionCareLevel] = useState("");
  const [admissionCareLevelName, setAdmissionCareLevelName] = useState("");

  const [wardDepartments, setWardDepartments] = useState([]);
  const [wardName, setWardName] = useState("");

  const [occupiedBeds, setOccupiedBeds] = useState("0");
  const [vacantBeds, setVacantBeds] = useState("0");

  const [admissionDate, setAdmissionDate] = useState("");
  const [admissionRemarks, setAdmissionRemarks] = useState("");
  const [admissionPriority, setAdmissionPriority] = useState("Normal");
  const [admissionAdvised, setAdmissionAdvised] = useState(false);
  const [wardDepartment, setWardDepartment] = useState([]);
  const [careLevels, setCareLevels] = useState([]);
  const [cleaningBeds, setCleaningBeds] = useState("0");
  const [currentSearchParams, setCurrentSearchParams] = useState(null);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [admissionPriorities, setAdmissionPriorities] = useState([
    "Normal",
    "Urgent",
    "Critical",
  ]);
  const [surgeryItems, setSurgeryItems] = useState([
    {
      surgeryId: null,
      surgeryName: "",
    },
  ]);

  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [clinicalPopupType, setClinicalPopupType] = useState("visits");
  const [labInvestigationsData, setLabInvestigationsData] = useState([]);
  const [labInvestigationsLoading, setLabInvestigationsLoading] = useState(false);
  const [labInvestigationsCurrentPage, setLabInvestigationsCurrentPage] = useState(0);
  const [labInvestigationsTotalElements, setLabInvestigationsTotalElements] = useState(0);
  const [labInvestigationsPageSize, setLabInvestigationsPageSize] = useState(5);

  const [radiologyHistoryData, setRadiologyHistoryData] = useState([]);
  const [radiologyHistoryLoading, setRadiologyHistoryLoading] = useState(false);
  const [radiologyHistoryCurrentPage, setRadiologyHistoryCurrentPage] = useState(0);
  const [radiologyHistoryTotalElements, setRadiologyHistoryTotalElements] = useState(0);
  const [radiologyHistoryPageSize, setRadiologyHistoryPageSize] = useState(5);

  const [previousVitalsData, setPreviousVitalsData] = useState([]);
  const [previousVisitsData, setPreviousVisitsData] = useState([]);
  const [previousPsychiatristData, setPreviousPsychiatristData] = useState([]);

  const [visitsCurrentPage, setVisitsCurrentPage] = useState(0);
  const [visitsTotalPages, setVisitsTotalPages] = useState(0);
  const [visitsTotalElements, setVisitsTotalElements] = useState(0);
  const [visitsPageSize, setVisitsPageSize] = useState(5);
  const [visitsLoading, setVisitsLoading] = useState(false);

  const [vitalsCurrentPage, setVitalsCurrentPage] = useState(0);
  const [vitalsTotalPages, setVitalsTotalPages] = useState(0);
  const [vitalsTotalElements, setVitalsTotalElements] = useState(0);
  const [vitalsPageSize, setVitalsPageSize] = useState(5);
  const [vitalsLoading, setVitalsLoading] = useState(false);

  const [psychiatristCurrentPage, setPsychiatristCurrentPage] = useState(0);
  const [psychiatristTotalPages, setPsychiatristTotalPages] = useState(0);
  const [psychiatristTotalElements, setPsychiatristTotalElements] = useState(0);
  const [psychiatristPageSize, setPsychiatristPageSize] = useState(5);
  const [psychiatristLoading, setPsychiatristLoading] = useState(false);
  const [selectedPsychiatristHistory, setSelectedPsychiatristHistory] =
    useState(null);
  const [showPsychiatristDetailModal, setShowPsychiatristDetailModal] =
    useState(false);

  const [confirmationPopup, setConfirmationPopup] = useState({
    show: false,
    message: "",
    type: "success",
    onConfirm: null,
    onCancel: null,
    confirmText: "Yes",
    cancelText: "No",
  });

  const [distanceVisionData, setDistanceVisionData] = useState([]);
  const [nearVisionData, setNearVisionData] = useState([]);

  // ─── Referral state (enhanced) ───────────────────────────────────────────
  const [referralAdvised, setReferralAdvised] = useState(false);
  const [referralType, setReferralType] = useState(""); // "internal" | "external"
  const [referralNotes, setReferralNotes] = useState("");
  const [referralSpecialties, setReferralSpecialties] = useState([]); // filtered dept type 5
  const [referralSpecialtyLoading, setReferralSpecialtyLoading] = useState(false);
  const [referralDepartmentId, setReferralDepartmentId] = useState(""); // internal + external
  const [referralDoctors, setReferralDoctors] = useState([]); // internal doctors
  const [referralDoctorLoading, setReferralDoctorLoading] = useState(false);
  const [internalRefDoctorId, setInternalRefDoctorId] = useState(""); // internal
  const [externalReferralDoctorName, setExternalReferralDoctorName] = useState(""); // external
  const [externalReferredHospitalName, setExternalReferredHospitalName] = useState(""); // external

  const [isPregnant, setIsPregnant] = useState(false);
  const [surgeryActionType, setSurgeryActionType] = useState("");
  const [surgeryAdviseText, setSurgeryAdviseText] = useState("");

  const obgDetailsRef = useRef();

  // 👈 track which row's Start Consultation is currently in progress
  const [startingVisitId, setStartingVisitId] = useState(null);

  const fetchDistanceVisionData = async () => {
    if (distanceVisionLoadedRef.current) return;
    try {
      const data = await getRequest(OPTH_MAS_DISTANCE_VISION);
      if (data.status === 200 && Array.isArray(data.response)) {
        setDistanceVisionData(data.response);
        distanceVisionLoadedRef.current = true;
      } else {
        setDistanceVisionData([]);
      }
    } catch (error) {
      console.error("Error fetching Distance Vision data:", error);
    }
  };

  const fetchNearVisionData = async () => {
    if (nearVisionLoadedRef.current) return;
    try {
      const data = await getRequest(OPTH_MAS_NEAR_VISION);
      if (data.status === 200 && Array.isArray(data.response)) {
        setNearVisionData(data.response);
        nearVisionLoadedRef.current = true;
      } else {
        setNearVisionData([]);
      }
    } catch (error) {
      console.error("Error fetching Near Vision data:", error);
    }
  };

  const fetchPreviousVisits = async (
    patientId,
    hospitalId,
    page = 0,
    size = 5,
  ) => {
    if (!patientId) return;

    try {
      setVisitsLoading(true);
      const url = `${GET_PREVIOUS_OPD_VISIT_HISTORY}?patientId=${patientId}&hospitalId=${hospitalId}&page=${page}&size=${size}`;
      console.log("Calling API:", url);

      const response = await getRequest(url);
      console.log("Response:", response);

      if (response.status === 200 && response.response) {
        const data = response.response.content || [];
        setPreviousVisitsData(data);
        setVisitsTotalPages(response.response.totalPages || 0);
        setVisitsTotalElements(response.response.totalElements || 0);
        setVisitsCurrentPage(response.response.pageable?.pageNumber || page);
      } else {
        setPreviousVisitsData([]);
        setVisitsTotalPages(0);
        setVisitsTotalElements(0);
      }
    } catch (error) {
      console.error("Error fetching previous visits:", error);
      setPreviousVisitsData([]);
      setVisitsTotalPages(0);
      setVisitsTotalElements(0);
    } finally {
      setVisitsLoading(false);
    }
  };

  const fetchPreviousVitals = async (
    patientId,
    hospitalId,
    page = 0,
    size = 5,
  ) => {
    if (!patientId) {
      console.warn("fetchPreviousVitals: patientId is required");
      return;
    }

    try {
      setVitalsLoading(true);
      const url = `${GET_PREVIOUS_OPD_VITALS_DETAILS_HISTORY}?patientId=${patientId}&hospitalId=${hospitalId}&page=${page}&size=${size}`;
      console.log("Fetching vitals from URL:", url);

      const response = await getRequest(url);
      console.log("Vitals API response:", response);

      if (response?.status === 200 && response?.response) {
        let vitalsData = response.response;
        let paginationInfo = response.response;

        if (vitalsData.content) {
          vitalsData = vitalsData.content;
          paginationInfo = response.response;
        }

        const vitalsList = Array.isArray(vitalsData) ? vitalsData : [];

        const formattedVitals = vitalsList.map((vital) => ({
          visitDate: vital.visitDate || vital.createdDate || "",
          height: vital.height || "",
          weight: vital.weight || "",
          bmi: vital.bmi || "",
          bpSystolic: vital.bpSystolic || vital.systolicBP || "",
          bpDiastolic: vital.bpDiastolic || vital.diastolicBP || "",
          pulse: vital.pulse || "",
          temperature: vital.temperature || "",
          rr: vital.rr || "",
          spo2: vital.spo2 || "",
        }));

        console.log("Formatted vitals:", formattedVitals);
        setPreviousVitalsData(formattedVitals);
        setVitalsTotalPages(paginationInfo.totalPages || 0);
        setVitalsTotalElements(paginationInfo.totalElements || 0);
        setVitalsCurrentPage(paginationInfo.pageable?.pageNumber || page);
      } else {
        console.warn("No vitals data received or invalid response");
        setPreviousVitalsData([]);
        setVitalsTotalPages(0);
        setVitalsTotalElements(0);
      }
    } catch (error) {
      console.error("Error fetching previous vitals:", error);
      setPreviousVitalsData([]);
      setVitalsTotalPages(0);
      setVitalsTotalElements(0);
    } finally {
      setVitalsLoading(false);
    }
  };

  // ---- Lab Investigations History ----
  const fetchLabInvestigationsHistory = async (
    patientId,
    hospitalId,
    page = 0,
    size = 5,
  ) => {
    if (!patientId || !hospitalId) return;
    try {
      setLabInvestigationsLoading(true);
      const params = new URLSearchParams();
      params.append("hospitalId", hospitalId);
      params.append("patientId", patientId);
      params.append("IPD", "false");
      params.append("page", page);
      params.append("size", size);

      const url = `${LAB_INVESTIGATIONS_REPORT_ALL_URL}?${params.toString()}`;
      const response = await getRequest(url);

      if (response?.status === 200 && response?.response) {
        setLabInvestigationsData(response.response.content || []);
        setLabInvestigationsTotalElements(response.response.totalElements || 0);
        setLabInvestigationsCurrentPage(response.response.pageable?.pageNumber ?? page);
      } else {
        setLabInvestigationsData([]);
        setLabInvestigationsTotalElements(0);
      }
    } catch (err) {
      console.error("Error fetching lab investigations history:", err);
      setLabInvestigationsData([]);
      setLabInvestigationsTotalElements(0);
    } finally {
      setLabInvestigationsLoading(false);
    }
  };

  // ---- Radiology / PACS Study List ----
  const fetchRadiologyHistory = async (patientId, page = 0, size = 5) => {
    if (!patientId) return;
    try {
      setRadiologyHistoryLoading(true);
      const params = new URLSearchParams();
      params.append("patientId", patientId);
      params.append("page", page);
      params.append("size", size);

      const url = `${PACS_STUDY_LIST_GET_API}?${params.toString()}`;
      const response = await getRequest(url);

      if (response?.status === 200 && response?.response) {
        setRadiologyHistoryData(response.response.content || []);
        setRadiologyHistoryTotalElements(response.response.totalElements || 0);
        setRadiologyHistoryCurrentPage(response.response.pageable?.pageNumber ?? page);
      } else {
        setRadiologyHistoryData([]);
        setRadiologyHistoryTotalElements(0);
      }
    } catch (err) {
      console.error("Error fetching radiology history:", err);
      setRadiologyHistoryData([]);
      setRadiologyHistoryTotalElements(0);
    } finally {
      setRadiologyHistoryLoading(false);
    }
  };

  const normalizePsychiatristQuestion = (detail = {}) => ({
    questionId: detail.questionId ?? detail.id ?? detail.question_id ?? null,
    questionText:
      detail.questionText ??
      detail.question ??
      detail.questionName ??
      detail.question_label ??
      detail.questionDescription ??
      "",
    answerOptionId:
      detail.answerOptionId ?? detail.answerId ?? detail.optionId ?? null,
    answerValue:
      detail.answerValue ??
      detail.value ??
      detail.answer ??
      detail.questionsAns ??
      detail.selectedValue ??
      detail.responseValue ??
      "",
    questionsAns:
      detail.questionsAns ??
      detail.answerValue ??
      detail.value ??
      detail.answer ??
      "",
    answerCode: detail.answerCode ?? detail.code ?? null,
    answerScore:
      detail.answerScore ??
      detail.score ??
      detail.marks ??
      detail.answerMarks ??
      detail.selectedScore ??
      null,
  });

  const getPsychiatristAssessmentPayload = (source = {}) => {
    const assessment =
      source.psychiatristAssessment ||
      source.psychiatricAssessment ||
      source.previousOpdPsychiatryHistoryResponse ||
      source.assessment ||
      source;

    const selectedBlock =
      source.assessmentBlock || source.selectedAssessment || null;
    const assessmentBlocks = Array.isArray(source.assessmentBlocks)
      ? source.assessmentBlocks
      : Array.isArray(assessment?.assessments)
        ? assessment.assessments
        : selectedBlock
          ? [selectedBlock]
          : [];

    const explicitRows = Array.isArray(assessment?.rows)
      ? assessment.rows
      : Array.isArray(assessment?.topicWiseDetails)
        ? assessment.topicWiseDetails
        : [];

    const normalizedAssessmentBlocks = assessmentBlocks.map((block = {}) => {
      const questions = Array.isArray(block.questionsResponses)
        ? block.questionsResponses
        : Array.isArray(block.questions)
          ? block.questions
          : Array.isArray(block.details)
            ? block.details
            : [];

      const normalizedQuestions = questions.map(normalizePsychiatristQuestion);
      const blockScore = normalizedQuestions.reduce((sum, item) => {
        const value = Number(item?.answerScore ?? 0);
        return sum + (Number.isNaN(value) ? 0 : value);
      }, 0);

      return {
        headingId:
          block.headingId ??
          block.topicId ??
          block.questionHeadingId ??
          block.assessmentHeaderId ??
          block.id ??
          "",
        headingName:
          block.headingName ??
          block.topicName ??
          block.questionHeadingName ??
          block.assessmentName ??
          "",
        headingCode:
          block.headingCode ??
          block.topicCode ??
          block.questionHeadingCode ??
          "",
        questions: normalizedQuestions,
        score: Number.isFinite(blockScore) ? blockScore : 0,
      };
    });

    const normalizedRows = explicitRows.map((row = {}) => ({
      headingId:
        row.headingId ?? row.topicId ?? row.questionHeadingId ?? row.id ?? "",
      headingName:
        row.headingName ??
        row.topicName ??
        row.questionHeadingName ??
        row.topic ??
        "",
      headingCode:
        row.headingCode ?? row.topicCode ?? row.questionHeadingCode ?? "",
      questions: Array.isArray(row.questions)
        ? row.questions.map(normalizePsychiatristQuestion)
        : Array.isArray(row.details)
          ? row.details.map(normalizePsychiatristQuestion)
          : Array.isArray(row.answers)
            ? row.answers.map(normalizePsychiatristQuestion)
            : [],
      score: Number(row.score ?? row.totalScore ?? 0) || 0,
    }));

    const directDetails = Array.isArray(assessment?.details)
      ? assessment.details.map(normalizePsychiatristQuestion)
      : Array.isArray(assessment?.questions)
        ? assessment.questions.map(normalizePsychiatristQuestion)
        : Array.isArray(assessment?.assessmentDetails)
          ? assessment.assessmentDetails.map(normalizePsychiatristQuestion)
          : [];

    const rows =
      normalizedAssessmentBlocks.length > 0
        ? normalizedAssessmentBlocks
        : normalizedRows.length > 0
          ? normalizedRows
          : directDetails.length > 0
            ? [
              {
                headingId:
                  assessment?.topicId ??
                  assessment?.headingId ??
                  assessment?.topicWiseId ??
                  "",
                headingName:
                  assessment?.topicName ||
                  assessment?.headingName ||
                  assessment?.topic ||
                  "",
                headingCode:
                  assessment?.topicCode || assessment?.headingCode || "",
                questions: directDetails,
                score: 0,
              },
            ]
            : [];

    const details =
      directDetails.length > 0
        ? directDetails
        : rows.flatMap((row) =>
          Array.isArray(row.questions) ? row.questions : [],
        );

    const score =
      assessment?.totalScore ??
      source.totalScore ??
      rows.reduce((sum, row) => {
        const value = Number(row?.score ?? 0);
        return sum + (Number.isNaN(value) ? 0 : value);
      }, 0);

    const topicName =
      selectedBlock?.topicName ||
      assessmentBlocks[0]?.topicName ||
      assessment?.topicName ||
      assessment?.headingName ||
      assessment?.topic ||
      rows[0]?.headingName ||
      "-";

    const assessmentDate =
      assessment?.assessmentDate ||
      assessment?.createdDate ||
      assessment?.createdAt ||
      assessment?.visitDate ||
      source.assessmentDate ||
      source.visitDate ||
      source.createdDate ||
      source.createdAt ||
      "-";

    return {
      assessmentDate,
      topicName,
      doctorName:
        assessment?.doctorName ||
        assessment?.prescribedBy ||
        source.doctorName ||
        source.createdByName ||
        source.userName ||
        "-",
      score: Number.isFinite(Number(score)) ? Number(score) : "-",
      assessment: {
        assessments: assessmentBlocks.map((block) => ({
          topicName: block.topicName || block.headingName || topicName,
          questionsResponses: Array.isArray(block.questions)
            ? block.questions.map((question) => ({
              questionName:
                question.questionText || question.questionName || "",
              questionsAns:
                question.questionsAns ?? question.answerValue ?? "",
              questionText: question.questionText || "",
              answerValue:
                question.answerValue ?? question.questionsAns ?? "",
              answerOptionId: question.answerOptionId ?? null,
              answerCode: question.answerCode ?? null,
              answerScore: question.answerScore ?? null,
            }))
            : [],
        })),
        topicId:
          selectedBlock?.assessmentHeaderId ||
          selectedBlock?.topicId ||
          assessmentBlocks[0]?.assessmentHeaderId ||
          assessmentBlocks[0]?.topicId ||
          assessment?.topicId ||
          assessment?.headingId ||
          assessment?.topicWiseId ||
          rows[0]?.headingId ||
          null,
        topicName: topicName === "-" ? "" : topicName,
        topicCode:
          selectedBlock?.topicCode ||
          assessmentBlocks[0]?.topicCode ||
          assessment?.topicCode ||
          assessment?.headingCode ||
          rows[0]?.headingCode ||
          "",
        details,
        rows:
          rows.length > 0
            ? rows
            : [
              {
                headingId:
                  assessment?.topicId ||
                  assessment?.headingId ||
                  assessment?.topicWiseId ||
                  "",
                headingName: topicName === "-" ? "" : topicName,
                headingCode:
                  assessment?.topicCode || assessment?.headingCode || "",
                questions: details,
                score: Number.isFinite(Number(score)) ? Number(score) : 0,
              },
            ],
      },
    };
  };

  const normalizePsychiatristHistoryResponse = (response) => {
    if (response?.status !== 200 || !response?.response) {
      return null;
    }

    const payload = response.response;
    const candidateList = [
      payload.content,
      payload.response?.content,
      payload.data,
      payload.list,
      payload.items,
      payload.previousOpdPsychiatryHistoryResponse,
      payload.previousOpdPsychiatryHistoryResponseList,
      payload.previousPsychiatristHistoryResponse,
      payload.previousPsychiatristHistoryList,
      payload.psychiatristHistoryResponse,
      payload.psychiatristHistoryList,
      payload,
    ];

    const content =
      candidateList.find((item) => Array.isArray(item)) ||
      (payload && typeof payload === "object"
        ? [
          payload.previousOpdPsychiatryHistoryResponse ||
          payload.psychiatristAssessment ||
          payload.psychiatricAssessment ||
          payload.assessment ||
          payload,
        ]
        : []);

    const formattedData = content
      .flatMap((item) => {
        const assessments = Array.isArray(item?.assessments)
          ? item.assessments
          : [];

        if (assessments.length > 0) {
          return assessments.map((assessmentBlock) =>
            getPsychiatristAssessmentPayload({
              ...item,
              assessmentBlock,
              assessmentBlocks: [assessmentBlock],
            }),
          );
        }

        return [getPsychiatristAssessmentPayload(item)];
      })
      .filter((item) => {
        const detailCount = Array.isArray(item?.assessment?.details)
          ? item.assessment.details.length
          : 0;
        const rowCount = Array.isArray(item?.assessment?.rows)
          ? item.assessment.rows.length
          : 0;
        return (
          detailCount > 0 ||
          rowCount > 0 ||
          item.topicName !== "-" ||
          item.doctorName !== "-" ||
          item.score !== "-"
        );
      });

    const flattenedCount = formattedData.length;
    const backendTotalElements = Number(
      payload.totalElements ||
      payload.total_elements ||
      payload.totalCount ||
      0,
    );

    return {
      data: formattedData,
      totalPages: payload.totalPages || payload.total_pages || 0,
      totalElements:
        Math.max(
          Number.isFinite(backendTotalElements) ? backendTotalElements : 0,
          flattenedCount,
        ) || flattenedCount,
      currentPage:
        payload.pageable?.pageNumber ??
        payload.pageNumber ??
        payload.currentPage ??
        payload.page ??
        0,
    };
  };

  const fetchPreviousPsychiatristHistory = async (
    patientId,
    hospitalId,
    page = 0,
    size = 5,
  ) => {
    if (!patientId) return;

    try {
      setPsychiatristLoading(true);
      const url = `${GET_PREVIOUS_OPD_PSYCHIATRIST_DETAILS_HISTORY}?patientId=${patientId}&hospitalId=${hospitalId}&page=${page}&size=${size}`;
      console.log("Calling psychiatrist history API:", url);

      let response = await getRequest(url);
      console.log("Psychiatrist history response:", response);

      let parsed = normalizePsychiatristHistoryResponse(response);

      if (!parsed) {
        const fallbackUrl = `${GET_PREVIOUS_OPD_VISIT_HISTORY}?patientId=${patientId}&hospitalId=${hospitalId}&page=${page}&size=${size}`;
        console.log("Falling back to visit history URL:", fallbackUrl);
        response = await getRequest(fallbackUrl);
        parsed = normalizePsychiatristHistoryResponse(response);
      }

      if (parsed) {
        setPreviousPsychiatristData(parsed.data);
        setPsychiatristTotalPages(parsed.totalPages);
        setPsychiatristTotalElements(parsed.totalElements);
        setPsychiatristCurrentPage(parsed.currentPage);
      } else {
        setPreviousPsychiatristData([]);
        setPsychiatristTotalPages(0);
        setPsychiatristTotalElements(0);
      }
    } catch (error) {
      console.error("Error fetching previous psychiatrist history:", error);
      setPreviousPsychiatristData([]);
      setPsychiatristTotalPages(0);
      setPsychiatristTotalElements(0);
    } finally {
      setPsychiatristLoading(false);
    }
  };

  const fetchWardCategoryData = async () => {
    if (wardCategoryLoadedRef.current) return;
    try {
      const data = await getRequest(MAS_WARD_CATEGORY_GET_ALL);
      if (data.status === 200 && Array.isArray(data.response)) {
        setWardCategories(data.response);
        wardCategoryLoadedRef.current = true;
      } else {
        setWardCategories([]);
      }
    } catch (error) {
      console.error("Error fetching WardCategory data:", error);
    }
  };

  const fetchWardData = async (categoryId) => {
    try {
      const data = await getRequest(`${MAS_WARDS_GET_BY_ID}/${categoryId}`);
      if (data.status === 200 && Array.isArray(data.response)) {
        setWardDepartments(data.response);
      } else {
        setWardDepartments([]);
      }
    } catch (error) {
      console.error("Error fetching Ward data:", error);
    }
  };

  const isOnlyDefaultTreatmentRow = (items) => {
    return (
      items.length === 1 &&
      !items[0].treatmentId &&
      !items[0].drugId &&
      !items[0].drugName &&
      !items[0].dosage &&
      !items[0].frequency &&
      !items[0].days
    );
  };

  const handleSelectVisitType = (type) => {
    setClinicalPopupType(type);
    setShowPopup(true);
  };

  const handleWardCategoryChange = (categoryId) => {
    setWardCategory(categoryId);
    setWardName("");
    setOccupiedBeds("0");
    setVacantBeds("0");
    setWardDepartments([]);
    setAdmissionCareLevel("");
    setAdmissionCareLevelName("");

    const selectedCategory = wardCategories.find(
      (cat) => Number(cat.categoryId) === Number(categoryId),
    );

    if (selectedCategory) {
      setAdmissionCareLevel(selectedCategory.careId);
      setAdmissionCareLevelName(selectedCategory.careLevelName);
      fetchWardData(categoryId);
    }

    setErrors((prev) => ({
      ...prev,
      wardCategory: "",
      admissionCareLevel: "",
      wardName: "",
    }));
  };

  const handleSurgeryStartTimeChange = async (timeValue) => {
    setSurgeryStartTime(timeValue);

    if (surgeryEndTime && timeValue) {
      const isValid = validateSurgeryTimes(timeValue, surgeryEndTime);
      if (!isValid) {
        showPopupMessage("Start time must be before end time", "error");
        setSurgeryStartTime("");
        return;
      }
    }

    if (surgeryDate && timeValue && selectedOT) {
      const isAvailable = await checkOTAvailability(
        selectedOT,
        surgeryDate,
      );
      if (!isAvailable) {
        setSurgeryStartTime("");
      }
    }
  };

  const handleSurgeryEndTimeChange = async (timeValue) => {
    setSurgeryEndTime(timeValue);

    if (surgeryStartTime && timeValue) {
      const isValid = validateSurgeryTimes(surgeryStartTime, timeValue);
      if (!isValid) {
        showPopupMessage("End time must be after start time", "error");
        setSurgeryEndTime("");
        return;
      }
    }

    if (surgeryDate && timeValue && selectedOT) {
      const isAvailable = await checkOTAvailability(
        selectedOT,
        surgeryDate,
      );
      if (!isAvailable) {
        setSurgeryEndTime("");
      }
    }
  };

  const [visionFormData, setVisionFormData] = useState({
    fundusGlow: {
      re: { uncorrected: "", pinhole: "", bestCorrected: "" },
      le: { uncorrected: "", pinhole: "", bestCorrected: "" },
    },
    vision: { distance: "", near: "" },
    retinoscopy: { re: { axis: "" }, le: { axis: "" } },
    measurements: {
      re: {
        keratometry: "",
        pachymetry: "",
        nonContactTonometry: "",
        fieldOfVN: "",
        iol: "",
      },
      le: {
        keratometry: "",
        pachymetry: "",
        nonContactTonometry: "",
        fieldOfVN: "",
        iol: "",
      },
    },
    spectacle: {
      re: { sph: "", cyl: "", axis: "" },
      le: { sph: "", cyl: "", axis: "" },
    },
    ipd: { value: "", use: "", typeOfLens: "" },
    anteriorSegment: {
      lids: "N",
      conjuctiva: "N",
      cornea: "N",
      anteriorChamber: "N",
      iris: "N",
      pupil: "N",
      lens: "N",
    },
    posteriorSegment: {
      re: {
        vitreous: "N",
        disc: "N",
        macula: "N",
        vessel: "N",
        periphery: "N",
      },
      le: {
        vitreous: "N",
        disc: "N",
        macula: "N",
        vessel: "N",
        periphery: "N",
      },
    },
    colourVision: { re: "", le: "" },
  });

  const anteriorLabels = {
    lids: "Lids",
    conjuctiva: "Conjuctiva",
    cornea: "Cornea",
    anteriorChamber: "Ant. Chamber",
    iris: "Iris",
    pupil: "Pupil",
    lens: "Lens",
  };

  const posteriorLabels = {
    vitreous: "Vitreous",
    disc: "Disc",
    macula: "Macula",
    vessel: "Vessel",
    periphery: "Periphery",
  };

  const fetchOperationTheatres = async () => {
    try {
      const response = await getRequest(`${MAS_OPERATION_THEATRE_GET_ALL}/1`);

      if (response?.status === 200 && Array.isArray(response.response)) {
        setOtOptions(response.response);
      } else {
        setOtOptions([]);
      }
    } catch (error) {
      console.error("Error fetching Operation Theatres:", error);
      setOtOptions([]);
    }
  };

  const handleSaveVision = (e) => {
    e.preventDefault();
    console.log("Vision data saved:", visionFormData);
    showPopupMessage("Vision examination saved successfully!", "success");
  };

  const handleFundusGlowChange = (eye, field, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      fundusGlow: {
        ...prev.fundusGlow,
        [eye]: { ...prev.fundusGlow[eye], [field]: value },
      },
    }));
  };

  const handleVisionChange = (e) => {
    const { name, value } = e.target;
    setVisionFormData((prev) => ({
      ...prev,
      vision: { ...prev.vision, [name]: value },
    }));
  };

  const handleRetinoscopyChange = (eye, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      retinoscopy: {
        ...prev.retinoscopy,
        [eye]: { axis: value },
      },
    }));
  };

  const handleMeasurementsChange = (eye, field, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [eye]: { ...prev.measurements[eye], [field]: value },
      },
    }));
  };

  const handleSpectacleChange = (eye, field, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      spectacle: {
        ...prev.spectacle,
        [eye]: { ...prev.spectacle[eye], [field]: value },
      },
    }));
  };

  const handleIpdChange = (e) => {
    const { name, value } = e.target;
    setVisionFormData((prev) => ({
      ...prev,
      ipd: { ...prev.ipd, [name]: value },
    }));
  };

  const handleAnteriorChange = (e) => {
    const { name, value } = e.target;
    setVisionFormData((prev) => ({
      ...prev,
      anteriorSegment: { ...prev.anteriorSegment, [name]: value },
    }));
  };

  const handlePosteriorChange = (eye, field, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      posteriorSegment: {
        ...prev.posteriorSegment,
        [eye]: { ...prev.posteriorSegment[eye], [field]: value },
      },
    }));
  };

  const handleColourVisionChange = (eye, value) => {
    setVisionFormData((prev) => ({
      ...prev,
      colourVision: { ...prev.colourVision, [eye]: value },
    }));
  };

  const fetchDrugOptions = async (searchText = "", page = 0) => {
    try {
      const params = new URLSearchParams();
      params.append(REQUEST_PARAM_SECTION_CODE, SECTION_CODE_FOR_DRUGS);
      params.append(REQUEST_PARAM_KEYWORD, searchText);
      params.append(REQUEST_PARAM_PAGE, page);
      params.append(REQUEST_PARAM_SIZE, 20);

      const response = await getRequest(
        `${GET_ALL_ITEMS_BY_NAME}?${params.toString()}`,
      );

      if (response.status === 200 && response.response?.content) {
        return {
          list: response.response.content,
          last: response.response.last,
        };
      }

      return { list: [], last: true };
    } catch (err) {
      console.error("Error fetching drug options:", err);
      return { list: [], last: true };
    }
  };

  const fetchDrugDetailsById = async (itemId) => {
    const hospitalId =
      selectedPatient?.hospitalId ||
      sessionStorage.getItem("hospitalId") ||
      localStorage.getItem("hospitalId");

    if (!hospitalId || !itemId) return null;

    try {
      const params = new URLSearchParams();
      params.append(REQUEST_PARAM_HOSPITAL_ID, hospitalId);
      params.append(REQUEST_PARAM_REQUESTED_DEPT_ID, DISPENSARY_DEPARTMENT_ID);

      const response = await getRequest(
        `${GET_ITEM_DETAILS_BY_ID}/${itemId}?${params.toString()}`,
      );

      if (response.status === 200 && response.response) {
        return response.response;
      }

      return null;
    } catch (error) {
      console.error("Error fetching item details:", error);
      return null;
    }
  };

  const handleDrugSearch = (value, index) => {
    setDrugSearch((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });

    setTreatmentItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        drugName: value,
        drugId: null,
        dispUnit: "",
        itemClassId: null,
        aDispQty: null,
        total: "",
      };
      return updated;
    });

    if (drugDebounceRef.current[index])
      clearTimeout(drugDebounceRef.current[index]);

    drugDebounceRef.current[index] = setTimeout(async () => {
      if (!value.trim()) {
        setDrugDropdown([]);
        return;
      }

      const result = await fetchDrugOptions(value, 0);
      setDrugDropdown(result.list);
      setDrugLastPage(result.last);
      setDrugPage(0);
      setActiveDrugDropdown(index);
    }, 700);
  };

  const loadFirstDrugPage = async (index) => {
    const searchText = drugSearch[index] || "";
    const result = await fetchDrugOptions(searchText, 0);

    setDrugDropdown(result.list);
    setDrugLastPage(result.last);
    setDrugPage(0);
    setActiveDrugDropdown(index);
  };

  const loadMoreDrugs = async () => {
    if (drugLastPage || activeDrugDropdown === null) return;

    const nextPage = drugPage + 1;
    const result = await fetchDrugOptions(
      drugSearch[activeDrugDropdown] || "",
      nextPage,
    );

    setDrugDropdown((prev) => [...prev, ...result.list]);
    setDrugLastPage(result.last);
    setDrugPage(nextPage);
  };

  const updateDrug = async (selectedDrug, index) => {
    if (!selectedDrug) return;

    const isDuplicate = treatmentItems.some(
      (item, i) => item.drugId === selectedDrug.itemId && i !== index,
    );

    if (isDuplicate) {
      setDuplicateItems([selectedDrug]);
      setShowDuplicatePopup(true);
      return;
    }

    const itemDetails = await fetchDrugDetailsById(selectedDrug.itemId);
    const normalizedDrug = itemDetails || selectedDrug;
    const stockValue =
      normalizedDrug.requestedDeptStocks ??
      normalizedDrug.currentDeptStocks ??
      selectedDrug.requestedDeptStocks ??
      selectedDrug.currentDeptStocks ??
      "0";

    setTreatmentItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        drugName:
          normalizedDrug.nomenclature ||
          normalizedDrug.itemName ||
          selectedDrug.nomenclature ||
          selectedDrug.itemName ||
          "",
        dosageUnit: normalizedDrug.dosageUnit || selectedDrug.dosageUnit || "",
        dispUnit:
          normalizedDrug.dispUnitName ||
          normalizedDrug.unitAuName ||
          normalizedDrug.dispUnit ||
          selectedDrug.dispUnitName ||
          selectedDrug.dispUnit ||
          "",
        drugId: normalizedDrug.itemId ?? selectedDrug.itemId,
        itemClassId: normalizedDrug.itemClassId ?? selectedDrug.itemClassId,
        aDispQty: normalizedDrug.adispQty ?? selectedDrug.aDispQty ?? 1,
        requestedDeptStocks: stockValue,
        stock: stockValue,
        total: calculateTotal({
          ...updated[index],
          itemClassId:
            normalizedDrug.itemClassId ?? selectedDrug.itemClassId ?? null,
          aDispQty: normalizedDrug.adispQty ?? selectedDrug.aDispQty ?? 1,
        }),
      };
      return updated;
    });

    setActiveDrugDropdown(null);
  };

  const fetchAllFrequencies = async () => {
    if (frequencyLoadedRef.current) return;
    try {
      const response = await getRequest(MAS_FREQUENCY_GET_ALL);

      if (response && response.response) {
        setAllFrequencies(response.response);
        frequencyLoadedRef.current = true;
      } else {
        console.warn("No frequencies found in response");
        setAllFrequencies([]);
      }
    } catch (error) {
      console.error("Error fetching frequencies:", error);
      setAllFrequencies([]);
    }
  };

  const fetchMasProcedureData = async (page, searchText = "") => {
    try {
      const data = await getRequest(
        `${MASTERS}/masProcedures/getAll?flag=0&page=${page}&size=20&search=${encodeURIComponent(searchText)}`,
      );

      if (data.status === 200 && data.response?.content) {
        return {
          list: data.response.content,
          last: data.response.last,
        };
      }

      return { list: [], last: true };
    } catch (error) {
      console.error("Error fetching Procedures:", error);
      return { list: [], last: true };
    }
  };

  const loadProcedureFirstPage = async (index) => {
    const searchText = procedureSearch[index] || "";
    const result = await fetchMasProcedureData(0, searchText);

    setProcedureDropdown(result.list);
    setProcedureLastPage(result.last);
    setProcedurePage(0);
  };

  const loadMoreProcedure = async () => {
    if (procedureLastPage) return;

    const nextPage = procedurePage + 1;
    const result = await fetchMasProcedureData(
      nextPage,
      procedureSearch[openProcedureDropdown] || "",
    );

    setProcedureDropdown((prev) => [...prev, ...result.list]);
    setProcedureLastPage(result.last);
    setProcedurePage(nextPage);
  };

  const updateProcedure = (selected, index) => {
    if (!selected) return;

    const exists = procedureCareItems.some(
      (item, idx) =>
        String(item.id) === String(selected.procedureId) && idx !== index,
    );

    if (exists) {
      setDuplicateItems([{ icdDiagnosis: selected.procedureName }]);
      setShowDuplicatePopup(true);
      return;
    }

    setProcedureCareItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        id: selected.procedureId,
        name: selected.procedureName,
      };
      return updated;
    });

    setProcedureSearch((prev) => {
      const updated = [...prev];
      updated[index] = "";
      return updated;
    });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      const refs = procedureDropdownRef.current;

      const clickedInside = refs.some(
        (ref) => ref && ref.contains && ref.contains(e.target),
      );

      if (!clickedInside) {
        setOpenProcedureDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchMasICDData = async (page, searchText = "") => {
    try {
      const data = await getRequest(
        `${MASTERS}/masIcd/all?flag=0&page=${page}&size=20&search=${encodeURIComponent(searchText)}`,
      );

      if (data.status === 200 && data.response?.content) {
        return {
          list: data.response.content,
          last: data.response.last,
        };
      }

      return { list: [], last: true };
    } catch (error) {
      console.error("Error fetching ICD:", error);
      return { list: [], last: true };
    }
  };

  const loadFirstPage = async (index) => {
    const searchText = search[index] || "";
    const result = await fetchMasICDData(0, searchText);

    setIcdDropdown(result.list);
    setLastPage(result.last);
    setPage(0);
  };

  const handleIcdSearch = (value, index) => {
    setSearch((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });

    setDiagnosisItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        icdDiagId: "",
        icdDiagnosis: value,
      };
      return updated;
    });

    if (debounceRef.current[index]) {
      clearTimeout(debounceRef.current[index]);
    }

    debounceRef.current[index] = setTimeout(async () => {
      if (!value.trim()) {
        setIcdDropdown([]);
        return;
      }
      const result = await fetchMasICDData(0, value);
      setIcdDropdown(result.list);
      setLastPage(result.last);
      setPage(0);
      setOpenDropdown(index);
    }, 700);
  };

  const loadMore = async () => {
    if (lastPage || openDropdown === null) return;

    const nextPage = page + 1;
    const result = await fetchMasICDData(nextPage, search[openDropdown] || "");

    setIcdDropdown((prev) => [...prev, ...result.list]);
    setLastPage(result.last);
    setPage(nextPage);
  };

  const updateICD = (selectedICD, index) => {
    if (!selectedICD) return;

    const exists = diagnosisItems.some(
      (item, idx) =>
        String(item.icdDiagId) === String(selectedICD.icdId) && idx !== index,
    );

    if (exists) {
      setDuplicateItems([
        { icdDiagnosis: `${selectedICD.icdCode} - ${selectedICD.icdName}` },
      ]);
      setShowDuplicatePopup(true);
      return;
    }

    setDiagnosisItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        icdDiagId: selectedICD.icdId,
        icdDiagnosis: `${selectedICD.icdCode} - ${selectedICD.icdName}`,
      };
      return updated;
    });

    setSearch((prev) => {
      const updated = [...prev];
      updated[index] = "";
      return updated;
    });

    if (errors.diagnosis || errors.workingDiagnosis) {
      setErrors((prev) => ({
        ...prev,
        diagnosis: "",
        workingDiagnosis: "",
      }));
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchWaitingList = async (filters = {}) => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      queryParams.append("page", "0");
      queryParams.append("size", DEFAULT_ITEMS_PER_PAGE);

      const doctorId =
        filters.doctorId || searchFilters.doctorList || userId || "";

      if (doctorId) {
        queryParams.append("doctorId", doctorId);
      }

      const res = await getRequest(
        `${GET_WAITING_LIST}?${queryParams.toString()}`,
      );
      if (res?.status === 200 && res?.response) {
        setWaitingList(res.response.content || []);
        setTotalRecords(res.response.totalElements || 0);
      } else {
        setWaitingList([]);
      }
    } catch (error) {
      console.error("Error fetching waiting list:", error);
      setWaitingList([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOpdTemplateData = async (overrideDoctorId) => {
    try {
      const doctorId =
        overrideDoctorId ||
        currentDoctorId ||
        searchFilters.doctorList ||
        selectedPatient?.doctorId ||
        selectedPatient?.doctor_id ||
        localStorage.getItem("userId") ||
        sessionStorage.getItem("userId") ||
        "";

      if (!doctorId) {
        setOpdTemplateData([]);
        return;
      }

      setTreatmentTemplateLoading(true);
      const queryParams = new URLSearchParams();
      queryParams.append("doctorId", doctorId);

      const data = await getRequest(
        `${OPD_TREATMENT_TEMPLATE_GET_ALL}?${queryParams.toString()}`,
      );

      if (data.status === 200 && Array.isArray(data.response)) {
        setOpdTemplateData(data.response);
        opdTemplateLoadedRef.current = true;
      } else {
        setOpdTemplateData([]);
      }
    } catch (error) {
      console.error("Error fetching OPD treatment template data:", error);
      setOpdTemplateData([]);
    } finally {
      setTreatmentTemplateLoading(false);
    }
  };

  const fetchDoctorData = async () => {
    try {
      const data = await getRequest(DOCTOR_BY_DEPARTMENT);

      if (data.status === 200 && Array.isArray(data.response)) {
        setDoctorData(data.response);

        const userId =
          localStorage.getItem("userId") || sessionStorage.getItem("userId");

        const loggedDoctor = data.response.find(
          (doctor) => String(doctor.userId) === String(userId),
        );

        if (loggedDoctor) {
          const initialFilters = {
            doctorList: String(loggedDoctor.userId),
            mobileNo: searchFilters.mobileNo,
            patientName: searchFilters.patientName,
          };

          setSearchFilters(initialFilters);

          await fetchWaitingList(initialFilters);
        }
      } else {
        setDoctorData([]);
      }
    } catch (error) {
      console.error("Error fetching Doctor data:", error);
      setDoctorData([]);
    }
  };

  useEffect(() => {
    if (initialDataLoadedRef.current) return;

    initialDataLoadedRef.current = true;

    fetchDoctorData();
    fetchOpdTemplateData();
    fetchAllFrequencies();
    fetchInvestigationTypes();
    fetchWardCategoryData();
    fetchDistanceVisionData();
    fetchNearVisionData();
    fetchOperationTheatres();
  }, []);

  const handleDiagnosisOpen = () => {
    fetchMasICDData();
  };

  const handleProcedureOpen = () => {
    fetchMasProcedureData();
  };

  const handleTreatmentOpen = () => {
    fetchDrugOptions();
    fetchAllFrequencies();
  };

  const handleAdmissionOpen = () => {
    fetchWardCategoryData();
  };

  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("");
  const [showDetailView, setShowDetailView] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const currentDoctorId =
    selectedPatient?.doctorId ||
    selectedPatient?.doctor_id ||
    selectedPatient?.doctor?.doctorId ||
    selectedPatient?.doctor?.id ||
    searchFilters.doctorList ||
    userId ||
    "";

  const handleTemplateOpen = () => {
    fetchOpdTemplateData(currentDoctorId);
  };
  const [showOtCalendarModal, setShowOtCalendarModal] = useState(false);
  const [showCurrentMedicationModal, setShowCurrentMedicationModal] =
    useState(false);
  const [currentMedicationActions, setCurrentMedicationActions] = useState({});

  const [showInvestigationModal, setShowInvestigationModal] = useState(false);
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [investigationModalType, setInvestigationModalType] =
    useState("create");
  const [treatmentModalType, setTreatmentModalType] = useState("create");

  const [investigationType, setInvestigationType] = useState(null);
  const [procedureCareType, setProcedureCareType] = useState("procedure");

  const [investigationTemplates, setInvestigationTemplates] = useState([]);
  const [selectedInvestigationTemplate, setSelectedInvestigationTemplate] =
    useState("Select..");
  const [investigationTemplateLoading, setInvestigationTemplateLoading] =
    useState(false);
  const [allInvestigations, setAllInvestigations] = useState([]);
  const [filteredInvestigationsByType, setFilteredInvestigationsByType] =
    useState([]);
  const [investigationTypes, setInvestigationTypes] = useState([]);
  const [activeInvestigationRowIndex, setActiveInvestigationRowIndex] =
    useState(null);

  const [expandedSections, setExpandedSections] = useState({
    personalDetails: false,
    clinicalHistory: true,
    vitalDetail: true,
    diagnosis: true,
    investigation: false,
    treatment: false,
    treatmentAdvice: false,
    procedureCare: false,
    surgeryAdvice: false,
    admissionAdvice: false,
    referral: false,
    followUp: false,
    doctorRemark: false,
    remarks: false,
    visionExamination: false,
    obgDetails: false,
    earExamination: false,
    gynaMaster: false,
    dentalExamination: false,
    pregnancy: false,
  });

  const [selectedHistoryType, setSelectedHistoryType] = useState("");

  const [formData, setFormData] = useState({
    height: "",
    weight: "",
    temperature: "",
    systolicBP: "",
    diastolicBP: "",
    pulse: "",
    bmi: "",
    rr: "",
    spo2: "",
    patientSymptoms: "", // Chief Complaints
    presentHistory: "", // Present History of Illness
    pastMedicalHistory: "", // Past Medical History
    allergyHistory: "", // Allergy History (new)
    clinicalExamination: "", // Clinical Notes / Old Reports
    treatmentAdvice: "",
    mlcCase: false,
  });
  const [psychiatristAssessment, setPsychiatristAssessment] = useState(null);

  const [errors, setErrors] = useState({});

  const [showCreateTemplateModal, setShowCreateTemplateModal] = useState(false);
  const [showUpdateTemplateModal, setShowUpdateTemplateModal] = useState(false);
  const [showTreatmentAdviceModal, setShowTreatmentAdviceModal] =
    useState(false);
  const [treatmentAdviceModalType, setTreatmentAdviceModalType] = useState("");

  const [selectedTemplate, setSelectedTemplate] = useState("Select..");
  const [templateName, setTemplateName] = useState("");
  const getToday = () => {
    const today = new Date();
    const localToday = new Date(
      today.getTime() - today.getTimezoneOffset() * 60000,
    );
    return localToday.toISOString().split("T")[0];
  };

  const isPastDate = (dateValue) => {
    if (!dateValue) return false;
    return dateValue < getToday();
  };
  const formatDateForDisplay = (value) => {
    if (!hasValue(value)) return "";

    const normalized = String(value).trim();
    const datePart = normalized.includes("T")
      ? normalized.split("T")[0]
      : normalized;

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(datePart)) return datePart;

    const isoMatch = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }

    const hyphenDisplayMatch = datePart.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (hyphenDisplayMatch) {
      const [, day, month, year] = hyphenDisplayMatch;
      return `${day}/${month}/${year}`;
    }

    const parsedDate = new Date(normalized);
    if (Number.isNaN(parsedDate.getTime())) return normalized;

    const day = String(parsedDate.getDate()).padStart(2, "0");
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const year = parsedDate.getFullYear();
    return `${day}/${month}/${year}`;
  };
  const [investigationItems, setInvestigationItems] = useState([
    {
      investigationId: "",
      templateIds: [],
      displayValue: "",
      date: getToday(),
    },
  ]);
  const [updateTemplateSelection, setUpdateTemplateSelection] =
    useState("Select..");
  const [templateType, setTemplateType] = useState("");
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    x: 0,
    y: 0,
    height: 0,
  });
  const [dropdownWidth, setDropdownWidth] = useState(0);

  const [workingDiagnosis, setWorkingDiagnosis] = useState("");

  const [followUps, setFollowUps] = useState({
    noOfFollowDays: "",
    followUpFlag: false,
    followUpDate: getToday(),
  });

  const [diagnosisItems, setDiagnosisItems] = useState([
    {
      icdDiagId: "",
      icdDiagnosis: "",
      communicableDisease: false,
      infectiousDisease: false,
    },
  ]);

  const openPopup = (type) => {
    setPopupType(type);
    setModelShowPopup(true);
  };

  const handleModelClose = () => {
    setModelShowPopup(false);
    setSelectedItems([]);
  };

  const handleOk = () => {
    if (selectedItems.length === 0) {
      alert("Please select at least one item.");
      return;
    }

    const newNames = selectedItems.map((x) => x.name);

    const mergeValues = (oldValue, newValues) => {
      const oldArr = oldValue ? oldValue.split(",").map((x) => x.trim()) : [];
      const merged = Array.from(new Set([...oldArr, ...newValues]));
      return merged.join(", ");
    };

    if (popupType === "symptoms") {
      setFormData({
        ...formData,
        patientSymptoms: mergeValues(formData.patientSymptoms, newNames),
      });
    }

    if (popupType === "past") {
      setFormData({
        ...formData,
        pastMedicalHistory: mergeValues(formData.pastMedicalHistory, newNames),
      });
    }

    if (popupType === "family") {
      setFormData({
        ...formData,
        presentHistory: mergeValues(formData.presentHistory, newNames),
      });
    }

    if (popupType === "treatmentAdvice") {
      setGeneralTreatmentAdvice((prev) => mergeValues(prev, newNames));
    }

    if (popupType === "doctorRemark") {
      setDoctorRemarksText((prev) => mergeValues(prev, newNames));
    }

    setModelShowPopup(false);
    setSelectedItems([]);
  };

  const handleSelect = (item) => {
    setSelectedItems((prev) => {
      const exists = prev.find((x) => x.id === item.id);

      if (exists) {
        return prev.filter((x) => x.id !== item.id);
      }

      return [...prev, item];
    });
  };

  const [templates, setTemplates] = useState([
    "Blood Test Template",
    "Cardiac Template",
    "Diabetes Template",
  ]);
  const [treatmentAdviceTemplates, setTreatmentAdviceTemplates] = useState([
    "MEDICINES TO BE REPEATED AT FAC",
    "WARM WATER GARGLING, WITH/WITHOUT",
    "REVIEW AFTER 3 MONTHS WITH - FBS - P",
    "REVIEW AFTER 3 MONTHS",
    "REVIEW AFTER 6 MONTHS",
  ]);

  const [treatmentItems, setTreatmentItems] = useState([
    {
      treatmentId: null,
      drugId: "",
      drugName: "",
      dispUnit: "",
      dosage: "",
      frequency: "",
      days: "",
      total: "",
      instruction: "",
      stock: "0",
      templateId: "",
    },
  ]);
  const [currentMedications, setCurrentMedications] = useState([]);

  const [treatmentAdviceSelection, setTreatmentAdviceSelection] = useState("");
  const [generalTreatmentAdvice, setGeneralTreatmentAdvice] = useState("");
  const [procedureTreatmentAdvice, setProcedureTreatmentAdvice] = useState("");
  const [physiotherapyTreatmentAdvice, setPhysiotherapyTreatmentAdvice] =
    useState("");
  const [selectedTreatmentAdviceItems, setSelectedTreatmentAdviceItems] =
    useState([]);

  const [procedureDropdown, setProcedureDropdown] = useState([]);
  const [procedurePage, setProcedurePage] = useState(0);
  const [procedureLastPage, setProcedureLastPage] = useState(true);
  const [procedureSearch, setProcedureSearch] = useState([]);
  const [openProcedureDropdown, setOpenProcedureDropdown] = useState(null);
  const procedureDropdownRef = useRef([]);

  const [investigationDropdown, setInvestigationDropdown] = useState([]);
  const [investigationSearch, setInvestigationSearch] = useState([]);
  const [investigationPage, setInvestigationPage] = useState(0);
  const [investigationLastPage, setInvestigationLastPage] = useState(true);
  const [openInvestigationDropdown, setOpenInvestigationDropdown] =
    useState(null);

  const debounceInvestigationRef = useRef([]);
  const dropdownInvestigationRefs = useRef([]);

  const [procedureCareItems, setProcedureCareItems] = useState([
    { id: "", name: "", frequency: "", days: "", remarks: "" },
  ]);
  const [procedureCareErrors, setProcedureCareErrors] = useState([]);

  const [physiotherapyItems, setPhysiotherapyItems] = useState([
    {
      name: "",
      frequency: "",
      days: "",
      remarks: "",
    },
  ]);

  const [surgeryType, setSurgeryType] = useState("major");
  const [surgerySearchInput, setSurgerySearchInput] = useState("");
  const [isSurgeryDropdownVisible, setIsSurgeryDropdownVisible] =
    useState(false);
  const [selectedSurgeryIndex, setSelectedSurgeryIndex] = useState(null);
  const [additionalAdvice, setAdditionalAdvice] = useState("");

  const defaultReferralData = {
    isReferred: "No",
    referTo: "",
    referralDate: getToday(),
    currentPriorityNo: "",
    referredHospitalName: "",
  };

  const [referralData, setReferralData] = useState(defaultReferralData);

  const [departmentData, setDepartmentData] = useState([
    {
      selected: false,
      doctor: "Select",
    },
  ]);

  const surgeryMasterLoadedRef = useRef(false);
  const otMasterLoadedRef = useRef(false);
  const [surgeryOptions, setSurgeryOptions] = useState([]);
  const [selectedBloodTestTemplate, setSelectedBloodTestTemplate] =
    useState("Select..");

  const itemsPerPage = 5;

  const [selectedTemplateIds, setSelectedTemplateIds] = useState(new Set());

  const handleOpenInvestigationModal = (type = "create") => {
    setInvestigationModalType(type);
    setShowInvestigationModal(true);
  };

  const handleCloseInvestigationModal = () => {
    setShowInvestigationModal(false);
    setInvestigationModalType("create");
  };

  const handleOpenTreatmentModal = (type = "create") => {
    setTreatmentModalType(type);
    setShowTreatmentModal(true);
  };

  const handleCloseTreatmentModal = () => {
    setShowTreatmentModal(false);
    setTreatmentModalType("create");
  };

  const handleOpenCurrentMedicationModal = () => {
    setActiveDrugDropdown(null);
    setOpenDropdown(null);
    setOpenInvestigationDropdown(null);
    setShowCurrentMedicationModal(true);
  };

  const handleSurgeryAdviceOpen = async () => {
    const willOpen = !expandedSections.surgeryAdvice;
    toggleSection("surgeryAdvice");

    if (!willOpen) return;

    surgeryMasterLoadedRef.current = false;

    await fetchSurgeryMasterData();

    if (!otMasterLoadedRef.current) {
      await fetchOperationTheatres();
      otMasterLoadedRef.current = true;
    }
  };

  const handleCloseCurrentMedicationModal = () => {
    setShowCurrentMedicationModal(false);
  };

  const handleInputFocus = (event, index) => {
    const rect = event.target.getBoundingClientRect();
    setDropdownPosition({
      x: rect.left,
      y: rect.top,
      height: rect.height,
    });
    setDropdownWidth(rect.width);
    setActiveInvestigationRowIndex(index);
    setDropdownVisible(true);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".form-control")) {
        setDropdownVisible(false);
      }
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const fetchCurrentMedications = async (patientId) => {
    try {
      const response = await getRequest(
        `${GET_PATIENT_PRESCRIPTION_DETAILS}/${patientId}`,
      );
      if (response?.status === 200 && Array.isArray(response.response)) {
        const medications = response.response.map((item, index) => ({
          id: item.prescriptionDtId || index + 1,
          drugId: item.drugId,
          drugName: item.drugName,
          dosage: item.dosage,
          days: item.days,
          frequency: item.frequency,
          total: item.total,
          instruction: item.instruction,
          prescribedBy: item.doctorName,
          department: item.departmentName,
          prescribedDate: item.prescribedDate,
          dosageUnit: item.dosageUnit ?? "",
          dispUnit: item.dispUnit ?? "",
          stock: item.stock || "0",
          itemClassId: item.itemClassId,
          aDispQty: item.aDispQty || 1,
        }));

        setCurrentMedications(medications);
      } else {
        setCurrentMedications([]);
      }
    } catch (error) {
      console.error("Error fetching current medications:", error);
      setCurrentMedications([]);
    }
  };

  const fetchInvestigationTypes = async () => {
    if (investigationTypeLoadedRef.current) return;
    const res = await getRequest(MAS_INVESTIGATION_UNIQUE_TYPES);
    if (res?.response) {
      setInvestigationTypes(res.response);
      investigationTypeLoadedRef.current = true;
    }
  };

  const fetchInvestigationTemplates = async (flag = 1, overrideDoctorId) => {
    try {
      setInvestigationTemplateLoading(true);

      const doctorId =
        overrideDoctorId ||
        currentDoctorId ||
        searchFilters.doctorList ||
        selectedPatient?.doctorId ||
        selectedPatient?.doctor_id ||
        localStorage.getItem("userId") ||
        sessionStorage.getItem("userId") ||
        "";

      if (!doctorId) {
        setInvestigationTemplates([]);
        return;
      }

      const queryParams = new URLSearchParams();
      queryParams.append("doctorId", doctorId);

      const response = await getRequest(
        `${OPD_TEMPLATE_GET_ALL_INVESTIGATIONS_TEMPLATES}/${flag}?${queryParams.toString()}`,
      );
      if (response && response.response) {
        setInvestigationTemplates(response.response);
      } else {
        setInvestigationTemplates([]);
      }
    } catch (error) {
      console.error("Error fetching investigation templates:", error);
      setInvestigationTemplates([]);
    } finally {
      setInvestigationTemplateLoading(false);
    }
  };

  const fetchInvestigations = async (page, searchText = "") => {
    try {
      let url = `${MAS_INVESTIGATION}/dynamic/all?flag=1&page=${page}&size=20`;

      if (searchText) {
        url += `&search=${encodeURIComponent(searchText)}`;
      }

      if (investigationType) {
        url += `&mainChargeCodeId=${investigationType}`;
      }

      const data = await getRequest(url);

      if (data.status === 200 && data.response?.content) {
        const selectedIds = investigationItems
          .map((item) => item.investigationId)
          .filter(Boolean);
        const uniqueContent = Array.from(
          new Map(
            data.response.content.map((item) => [item.investigationId, item]),
          ).values(),
        );

        return {
          list: uniqueContent.filter(
            (item) => !selectedIds.includes(item.investigationId),
          ),
          last: data.response.last,
        };
      }

      return { list: [], last: true };
    } catch (error) {
      console.error("Error fetching investigations:", error);
      return { list: [], last: true };
    }
  };

  const loadFirstInvestigationPage = async (index) => {
    const searchText = investigationSearch[index] || "";
    const result = await fetchInvestigations(0, searchText);

    setInvestigationDropdown(result.list);
    setInvestigationLastPage(result.last);
    setInvestigationPage(0);
  };

  // ─── Surgery Level change with confirm when surgery rows exist ─────────
  const handleSurgeryTypeChange = async (type) => {
    if (type === surgeryType) return;

    const hasExistingSurgeryRows = surgeryItems.some(
      (item) =>
        (item.surgeryId !== null && item.surgeryId !== undefined) ||
        (item.surgeryName && String(item.surgeryName).trim() !== ""),
    );

    if (hasExistingSurgeryRows) {
      const result = await Swal.fire({
        title: "Change Surgery Level?",
        text:
          "If you change the surgery level, the data you entered will be reset. Do you want to continue?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "No",
        reverseButtons: false,
        allowOutsideClick: false,
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    setSurgeryType(type);
    surgeryMasterLoadedRef.current = false;
    surgeryDataFetchedRef.current = false;
    setSurgeryOptions([]);
    resetSurgeryFields();
  };
  // ───────────────────────────────────────────────────────────────────────

  const handleInvestigationSearch = (value, index) => {
    setInvestigationSearch((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });

    setInvestigationItems((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        displayValue: value,
        investigationId: null,
      };

      return updated;
    });

    if (debounceInvestigationRef.current[index]) {
      clearTimeout(debounceInvestigationRef.current[index]);
    }

    debounceInvestigationRef.current[index] = setTimeout(async () => {
      if (!value.trim()) {
        setInvestigationDropdown([]);
        return;
      }

      const result = await fetchInvestigations(0, value);

      setInvestigationDropdown(result.list);
      setInvestigationLastPage(result.last);
      setInvestigationPage(0);
      setOpenInvestigationDropdown(index);
    }, 700);
  };

  const loadMoreInvestigations = async () => {
    if (investigationLastPage || openInvestigationDropdown === null) return;

    const nextPage = investigationPage + 1;
    const result = await fetchInvestigations(
      nextPage,
      investigationSearch[openInvestigationDropdown] || "",
    );

    setInvestigationDropdown((prev) => [...prev, ...result.list]);
    setInvestigationLastPage(result.last);
    setInvestigationPage(nextPage);
  };

  const updateInvestigation = (selected, index) => {
    if (!selected) return;

    setInvestigationItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        investigationId: selected.investigationId,
        displayValue: selected.investigationName,
      };
      return updated;
    });

    setInvestigationSearch((prev) => {
      const updated = [...prev];
      updated[index] = selected.investigationName;
      return updated;
    });

    setOpenInvestigationDropdown(null);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      const activeDropdownRef =
        dropdownInvestigationRefs.current[openInvestigationDropdown];

      if (activeDropdownRef && !activeDropdownRef.contains(e.target)) {
        setOpenInvestigationDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filterInvestigationsByMainChargeCode = () => {
    if (!investigationType || allInvestigations.length === 0) {
      setFilteredInvestigationsByType([]);
      return;
    }

    const selectedType = investigationTypes.find(
      (type) => type.value === investigationType,
    );

    if (selectedType) {
      const filtered = allInvestigations.filter(
        (inv) => inv.mainChargeCodeId === selectedType.id,
      );
      setFilteredInvestigationsByType(filtered);
    } else {
      setFilteredInvestigationsByType([]);
    }
  };

  const filterInvestigationsBySearch = (searchQuery) => {
    if (!searchQuery.trim()) {
      return filteredInvestigationsByType.slice(0, 5);
    }

    const filtered = filteredInvestigationsByType
      .filter(
        (inv) =>
          inv.investigationName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          inv.mainChargeCodeName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          inv.subChargeCodeName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()),
      )
      .slice(0, 5);

    return filtered;
  };

  useEffect(() => {
    if (activeDrugNameDropdown !== null) {
      const container = tableContainerRef.current;
      const inputEl = document.getElementById(
        `drug-name-${activeDrugNameDropdown}`,
      );
      const dropdownHeight = 200;

      if (container && inputEl) {
        const inputRect = inputEl.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();

        if (inputRect.bottom + dropdownHeight > containerRect.bottom) {
          container.scrollTop +=
            inputRect.bottom + dropdownHeight - containerRect.bottom + 10;
        }
      }
    }
  }, [activeDrugNameDropdown]);

  const handleInvestigationTemplateSelect = (template) => {
    const templateId = template.templateId;

    if (selectedTemplateIds.has(templateId)) {
      alert("This template is already selected");
      setSelectedInvestigationTemplate("Select..");
      return;
    }

    setSelectedTemplateIds((prev) => new Set([...prev, templateId]));
    setSelectedInvestigationTemplate(templateId);

    if (!template.investigationResponseList) return;

    let duplicateItemsBuffer = [];

    setInvestigationItems((prev) => {
      let updated = [...prev];
      const seenIds = new Set(
        updated.map((item) => item.investigationId).filter(Boolean),
      );

      if (
        updated.length === 1 &&
        !updated[0].investigationId &&
        !updated[0].displayValue
      ) {
        updated = [];
      }

      const existingMap = new Map(
        updated.map((item, itemIndex) => [item.investigationId, itemIndex]),
      );

      template.investigationResponseList.forEach((item) => {
        const existingIndex = existingMap.get(item.investigationId);

        if (seenIds.has(item.investigationId) && existingIndex !== undefined) {
          const existing = updated[existingIndex];

          if (existing && !existing.templateIds.includes(templateId)) {
            updated[existingIndex] = {
              ...existing,
              templateIds: [...existing.templateIds, templateId],
            };
          }

          duplicateItemsBuffer.push({
            investigationId: item.investigationId,
            investigationName:
              existing?.displayValue ?? item.investigationName ?? "",
          });
        } else {
          updated.push({
            displayValue:
              item.investigationName ??
              `Investigation #${item.investigationId}`,
            date: getToday(),
            investigationId: item.investigationId,
            templateSource: template.opdTemplateName,
            templateIds: [templateId],
          });
          seenIds.add(item.investigationId);
          existingMap.set(item.investigationId, updated.length - 1);
        }
      });

      return updated;
    });

    setTimeout(() => {
      const unique = Array.from(
        new Map(
          duplicateItemsBuffer.map((d) => [d.investigationId, d]),
        ).values(),
      );

      if (unique.length > 0) {
        setDuplicateItems(unique);
        setShowDuplicatePopup(true);
      }

      setSelectedInvestigationTemplate("Select..");
    }, 50);
  };

  const handleClearAllTemplates = () => {
    setSelectedTemplateIds(new Set());

    setInvestigationItems((prev) =>
      prev.filter((item) => (item.templateIds ?? []).length === 0),
    );
  };

  const handleRemoveTemplateItems = (templateId) => {
    setSelectedTemplateIds((prev) => {
      const newSet = new Set(prev);
      newSet.delete(templateId);
      return newSet;
    });

    setInvestigationItems((prev) =>
      prev
        .map((item) => {
          const originalTemplateIds = item.templateIds ?? [];

          if (originalTemplateIds.length === 0) {
            return item;
          }

          return {
            ...item,
            templateIds: originalTemplateIds.filter((id) => id !== templateId),
          };
        })
        .filter((item) => {
          const ids = item.templateIds ?? [];

          if (ids.length === 0 && item.templateSource) return false;

          return true;
        }),
    );
  };

  const handleVisitsPageChange = (newPage) => {
    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousVisits(
        selectedPatient.patientId,
        hospitalId,
        newPage,
        visitsPageSize,
      );
    }
  };

  const handleVitalsPageChange = (newPage) => {
    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousVitals(
        selectedPatient.patientId,
        hospitalId,
        newPage,
        vitalsPageSize,
      );
    }
  };

  const handleLabInvestigationsPageChange = (newPage) => {
    if (!selectedPatient) return;
    const hospitalId =
      selectedPatient.hospitalId ||
      sessionStorage.getItem("hospitalId") ||
      localStorage.getItem("hospitalId");
    fetchLabInvestigationsHistory(
      selectedPatient.patientId,
      hospitalId,
      newPage,
      labInvestigationsPageSize,
    );
  };

  const handleRadiologyHistoryPageChange = (newPage) => {
    if (!selectedPatient) return;
    fetchRadiologyHistory(
      selectedPatient.patientId,
      newPage,
      radiologyHistoryPageSize,
    );
  };

  const handlePsychiatristPageChange = (newPage) => {
    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousPsychiatristHistory(
        selectedPatient.patientId,
        hospitalId,
        newPage,
        psychiatristPageSize,
      );
    }
  };

  const handleVisitsPageSizeChange = (newSize) => {
    setVisitsPageSize(newSize);
    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousVisits(selectedPatient.patientId, hospitalId, 0, newSize);
    }
  };

  const handleVitalsPageSizeChange = (newSize) => {
    setVitalsPageSize(newSize);
    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousVitals(selectedPatient.patientId, hospitalId, 0, newSize);
    }
  };

  const handleInvestigationSelect = (index, investigation) => {
    const duplicate = investigationItems.find(
      (item, idx) =>
        idx !== index && item.investigationId === investigation.investigationId,
    );

    if (duplicate) {
      setDuplicateItems([
        {
          investigationId: investigation.investigationId,
          investigationName: investigation.investigationName,
        },
      ]);

      setShowDuplicatePopup(true);

      const newItems = [...investigationItems];
      newItems[index] = {
        ...newItems[index],
        name: "",
        investigationId: null,
      };

      setInvestigationItems(newItems);
      setActiveInvestigationRowIndex(null);
      return;
    }

    const fetchSurgeryMasterData = async () => {
      if (surgeryMasterLoadedRef.current) return;

      try {
        const response = await getRequest(`${MAS_SURGERY_GET_ALL}/0`);

        if (response?.status === 200 && Array.isArray(response.response)) {
          setSurgeryOptions(response.response);
          surgeryMasterLoadedRef.current = true;
        } else {
          setSurgeryOptions([]);
        }
      } catch (error) {
        console.error("Error fetching Surgery Master:", error);
        setSurgeryOptions([]);
      }
    };

    const newItems = [...investigationItems];
    newItems[index] = {
      ...newItems[index],
      displayValue: investigation.investigationName,
      investigationId: investigation.investigationId,
    };

    setInvestigationItems(newItems);
    setActiveInvestigationRowIndex(null);
  };

  const handleReferralChange = (field, value) => {
    const referralErrorKeys = [
      "referralDate",
      "referTo",
      "currentPriorityNo",
      "departmentData",
      "referredHospitalName",
      "referralNotes",
    ];

    if (field === "isReferred" && value === "No") {
      setReferralData({
        ...defaultReferralData,
        isReferred: "No",
        referralDate: "",
      });
      setReferralNotes("");
    } else if (field === "isReferred" && value === "Yes") {
      setReferralData((prev) => ({
        ...prev,
        isReferred: "Yes",
        referralDate: prev.referralDate || getToday(),
      }));
    } else if (field === "referTo") {
      setReferralData((prev) => ({
        ...prev,
        referTo: value,
        currentPriorityNo: value === "Internal" ? prev.currentPriorityNo : "",
        referredHospitalName:
          value === "External" ? prev.referredHospitalName : "",
      }));
    } else {
      setReferralData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }

    setErrors((prev) => {
      const updated = { ...prev };
      if (field === "isReferred" || field === "referTo") {
        referralErrorKeys.forEach((key) => {
          updated[key] = "";
        });
      } else {
        updated[field] = "";
      }
      return updated;
    });
  };

  const handleDepartmentChange = (index, field, value) => {
    const newData = [...departmentData];
    newData[index] = {
      ...newData[index],
      [field]: value,
    };
    setDepartmentData(newData);
    if (errors.departmentData) {
      setErrors((prev) => ({
        ...prev,
        departmentData: "",
      }));
    }
  };

  const handleAddDepartment = () => {
    setDepartmentData([
      ...departmentData,
      {
        selected: false,
        doctor: "Select",
      },
    ]);
  };

  const handleRemoveTreatmentTemplateItems = (templateId) => {
    setTreatmentItems((prev) => {
      const updated = prev
        .map((item) => {
          if (!item.templateId) return item;

          const ids = item.templateId
            .split(",")
            .filter((id) => id !== String(templateId));

          if (item.treatmentId != null) {
            return {
              ...item,
              templateId: ids.join(","),
            };
          }

          if (ids.length > 0) {
            return {
              ...item,
              templateId: ids.join(","),
            };
          }

          return null;
        })
        .filter((item) => item !== null);

      if (updated.length === 0) {
        return [
          {
            treatmentId: null,
            drugId: "",
            drugName: "",
            dispUnit: "",
            dosageUnit: "",
            dosage: "",
            frequency: "",
            days: "",
            total: "",
            instruction: "",
            stock: "",
            templateId: "",
          },
        ];
      }

      return updated;
    });

    setSelectedTreatmentTemplateIds((prev) => {
      const updated = new Set(prev);
      updated.delete(templateId);
      return updated;
    });
  };

  const handleRemoveDepartment = (index) => {
    if (departmentData.length === 1) return;
    const newData = departmentData.filter((_, i) => i !== index);
    setDepartmentData(newData);
  };

  useEffect(() => {
    if (showDetailView && selectedPatient) {
      if (currentDoctorId) {
        fetchInvestigationTemplates(1, currentDoctorId);
        fetchOpdTemplateData(currentDoctorId);
      } else {
        setInvestigationTemplates([]);
        setOpdTemplateData([]);
      }
    }
  }, [showDetailView, selectedPatient, currentDoctorId]);

  useEffect(() => {
    filterInvestigationsByMainChargeCode();
  }, [investigationType]);

  const handleFilterChange = (field, value) => {
    setSearchFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setCurrentPage(1);
  };

  useEffect(() => {
    if (userId) {
      setSearchFilters((prev) => ({
        ...prev,
        doctorList: userId,
      }));
    }
  }, [userId]);

  const handleSearch = async () => {
    const userId =
      localStorage.getItem("userId") || sessionStorage.getItem("userId");

    if (!userId) return;

    if (!searchFilters.doctorList) {
      showPopupMessage("Doctor is required", "error");
      return;
    }

    try {
      setIsSearching(true);
      const queryParams = new URLSearchParams();
      queryParams.append("page", "0");
      queryParams.append("size", DEFAULT_ITEMS_PER_PAGE);

      if (searchFilters.doctorList) {
        queryParams.append("doctorId", searchFilters.doctorList);
      }
      if (searchFilters.mobileNo?.trim()) {
        queryParams.append("mobileNumber", searchFilters.mobileNo.trim());
      }
      if (searchFilters.patientName?.trim()) {
        queryParams.append("patientName", searchFilters.patientName.trim());
      }

      const data = await getRequest(
        `${GET_WAITING_LIST}?${queryParams.toString()}`,
      );

      if (data.status === 200 && data.response) {
        const waitingListData = data.response.content || [];
        setWaitingList(waitingListData);
        setCurrentPage(1);
      } else {
        setWaitingList([]);
      }
    } catch (error) {
      console.error("Search API Error:", error);
      setWaitingList([]);
      showPopupMessage(
        "Failed to fetch waiting list. Please try again.",
        "error",
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setSearchFilters({
      doctorList: "",
      employeeNo: "",
      patientName: "",
    });
  };

  const fetchSurgeryMasterData = async () => {
    if (surgeryMasterLoadedRef.current) return;

    try {
      const level = surgeryType.toUpperCase();
      const response = await getRequest(
        `${MAS_SURGERY_GET_BY_LEVEL}/${level}/${1}`,
      );

      if (response?.status === 200 && Array.isArray(response.response)) {
        setSurgeryOptions(response.response);
        surgeryMasterLoadedRef.current = true;
      } else {
        setSurgeryOptions([]);
      }
    } catch (error) {
      console.error("Error fetching Surgery Master:", error);
      setSurgeryOptions([]);
    }
  };

  const checkVitalPresent = async (visitId) => {
    clearVitalFields();
    setOpdVitalsData(null);
    setVitalsAvailable(false);

    try {
      const data = await getRequest(
        `${PATIENT_OPD_BY_VISIT}?visitId=${visitId}`,
      );

      if (data?.status === 200 && data?.response) {
        const res = data.response;

        setOpdVitalsData(res);
        setVitalsAvailable(true);
        const medications =
          getCurrentMedicationSource(res).map(mapCurrentMedication);

        if (medications.length > 0) {
          setCurrentMedications(medications);
        } else {
          setCurrentMedications([]);
        }

        setFormData((prev) => ({
          ...prev,
          height: res.height || "",
          weight: res.weight || "",
          temperature: res.temperature || "",
          systolicBP: res.bpSystolic || "",
          diastolicBP: res.bpDiastolic || "",
          pulse: res.pulse || "",
          bmi: res.bmi || "",
          rr: res.rr || "",
          spo2: res.spo2 || "",
          mlcCase: res.mlcFlag === "s" ? true : false,
        }));

        return;
      }

      setOpdVitalsData(null);
      setVitalsAvailable(false);
      clearVitalFields();
      setCurrentMedicationActions({});
    } catch (error) {
      console.error("Error fetching vital data:", error);

      setOpdVitalsData(null);
      setVitalsAvailable(false);
      clearVitalFields();
      setCurrentMedicationActions({});
    }
  };

  const handleRowClick = async (patient) => {
    await fetchCurrentMedications(patient.patientId);
    setSelectedPatient(patient);
    setCurrentMedicationActions({});
    setShowDetailView(true);

    if (patient.patientId) {
      const hospitalId =
        patient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");

      await fetchPreviousVisits(
        patient.patientId,
        hospitalId,
        0,
        visitsPageSize,
      );
      await fetchPreviousVitals(
        patient.patientId,
        hospitalId,
        0,
        vitalsPageSize,
      );
      await checkVitalPresent(patient.visitId);

      if (patient.pregnancyDetails && pregnancyRef.current) {
        pregnancyRef.current.setData(patient.pregnancyDetails);
      }
    }

    const doctorId =
      patient.doctorId ||
      patient.doctor_id ||
      patient.doctor?.doctorId ||
      patient.doctor?.id ||
      searchFilters.doctorList ||
      userId ||
      "";
    if (doctorId) {
      void fetchInvestigationTemplates(1, doctorId);
      void fetchOpdTemplateData(doctorId);
    }
  };

  // 👈 Start Consultation handler — hits the visit status API first,
  // then fetches previous visit past-history & notes to auto-fill the
  // Past Medical History and Clinical Notes / Old Reports fields.
  const handleStartConsultation = async (patient, e) => {
    if (e) {
      e.stopPropagation();
    }

    if (!patient?.visitId) return;

    try {
      setStartingVisitId(patient.visitId);

      const response = await putRequest(
        `/visit/status/${patient.visitId}?visitStatus=${START_CONSULTATION_VISIT_STATUS}`,
      );

      if (response?.status === 200) {
        // 👇 Fetch previous visit past-history and notes
        try {
          const historyResponse = await getRequest(
            `/visit/${patient.visitId}/past-history-and-notes`,
          );

          if (historyResponse?.status === 200) {
            const historyData = historyResponse?.response || {};

            if (historyData.isPreviouslyVisited) {
              setFormData((prev) => ({
                ...prev,
                pastMedicalHistory:
                  historyData.previousVisitPastHistory ?? "",
                clinicalExamination:
                  historyData.previousVisitClinicalNotes ?? "",
              }));
            }
          } else {
            await Swal.fire({
              icon: "error",
              title: "Error",
              text:
                historyResponse?.message ||
                "Failed to fetch previous visit history. Please try again.",
            });
            return;
          }
        } catch (historyError) {
          console.error(
            "Error fetching past history and notes:",
            historyError,
          );
          await Swal.fire({
            icon: "error",
            title: "Error",
            text:
              historyError?.response?.data?.message ||
              historyError?.response?.message ||
              historyError?.message ||
              "Failed to fetch previous visit history. Please try again.",
          });
          return;
        }

        await handleRowClick(patient);
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text:
            response?.message ||
            "Failed to start consultation. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error starting consultation:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error?.response?.data?.message ||
          error?.response?.message ||
          error?.message ||
          "Failed to start consultation. Please try again.",
      });
    } finally {
      setStartingVisitId(null);
    }
  };

  const showConfirmationPopup = (
    message,
    type = "success",
    onConfirm = null,
    onCancel = null,
    confirmText = "Yes",
    cancelText = "No",
  ) => {
    setConfirmationPopup({
      show: true,
      message,
      type,
      onConfirm,
      onCancel,
      confirmText,
      cancelText,
    });
  };

  const handleConfirmPopupClose = (confirmed) => {
    const { onConfirm, onCancel } = confirmationPopup;

    if (confirmed && onConfirm) {
      onConfirm();
    } else if (!confirmed && onCancel) {
      onCancel();
    }

    setConfirmationPopup({
      show: false,
      message: "",
      type: "success",
      onConfirm: null,
      onCancel: null,
      confirmText: "Yes",
      cancelText: "No",
    });
  };

  const handleBackToList = () => {
    setShowDetailView(false);
    setSelectedPatient(null);
    setPsychiatristAssessment(null);
    if (earExaminationRef.current) {
      earExaminationRef.current.resetForm();
    }
    if (pregnancyRef.current) {
      pregnancyRef.current.resetForm();
    }
    setExpandedSections({
      personalDetails: false,
      clinicalHistory: false,
      vitalDetail: false,
      diagnosis: false,
      investigation: false,
      treatment: false,
      treatmentAdvice: false,
      procedureCare: false,
      surgeryAdvice: false,
      admissionAdvice: false,
      referral: false,
      followUp: false,
      doctorRemark: false,
      remarks: false,
      visionExamination: false,
      obgDetails: false,
      earExamination: false,
      gynaMaster: false,
    });

    setDoctorRemarksText("");
    setGeneralTreatmentAdvice("");
    setReferralNotes("");
    setReferralData(defaultReferralData);
    setFollowUps({
      noOfFollowDays: "",
      followUpFlag: false,
      followUpDate: getToday(),
    });

    setAdmissionAdvised(false);
    setAdmissionDate("");
    setAdmissionRemarks("");
    setWardCategory("");
    setAdmissionCareLevel("");
    setWardName("");
    setAdmissionPriority("Normal");
    setOccupiedBeds(0);
    setVacantBeds(0);

    setSelectedHistoryType("");

    setSelectedTemplateIds(new Set());
    setSelectedTreatmentTemplateIds(new Set());

    setDiagnosisItems([
      {
        icdDiagId: "",
        icdDiagnosis: "",
        communicableDisease: false,
        infectiousDisease: false,
      },
    ]);

    setWorkingDiagnosis("");

    setInvestigationItems([
      {
        investigationId: "",
        templateIds: [],
        displayValue: "",
        date: getToday(),
      },
    ]);

    setTreatmentItems([
      {
        treatmentId: null,
        drugId: "",
        drugName: "",
        dispUnit: "",
        dosage: "",
        frequency: "",
        days: "",
        total: "",
        instruction: "",
        stock: "0",
        templateId: "",
      },
    ]);

    setFormData({
      height: "",
      weight: "",
      temperature: "",
      systolicBP: "",
      diastolicBP: "",
      pulse: "",
      bmi: "",
      rr: "",
      spo2: "",
      patientSymptoms: "",
      clinicalExamination: "",
      mlcCase: false,
      presentHistory: "",
      pastMedicalHistory: "",
      allergyHistory: "",
    });

    resetSurgeryFields();
    setErrors({});

    setVisitsCurrentPage(0);
    setVisitsTotalPages(0);
    setVisitsTotalElements(0);
    setVitalsCurrentPage(0);
    setVitalsTotalPages(0);
    setVitalsTotalElements(0);

    setLabInvestigationsData([]);
    setLabInvestigationsTotalElements(0);
    setLabInvestigationsCurrentPage(0);

    setRadiologyHistoryData([]);
    setRadiologyHistoryTotalElements(0);
    setRadiologyHistoryCurrentPage(0);

    // Reset referral enhanced state
    setReferralAdvised(false);
    setReferralType("");
    setReferralDepartmentId("");
    setReferralDoctors([]);
    setInternalRefDoctorId("");
    setExternalReferralDoctorName("");
    setExternalReferredHospitalName("");

    // Reset surgery action type
    setSurgeryActionType("");
    setSurgeryAdviseText("");
  };

  const resetSurgeryFields = () => {
    setSelectedOT("");
    setSurgeryDate("");
    setSurgeryTime("");
    setSurgeryItems([{ surgeryId: null, surgeryName: "" }]);
    setSurgerySearchInput("");
    surgeryMasterLoadedRef.current = false;
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleHistoryTypeClick = (historyType) => {
    setSelectedHistoryType(historyType);
  };

  const handleOpenPsychiatristHistory = () => {
    handleHistoryTypeClick("psychiatrist-history");
    setClinicalPopupType("psychiatrist-history");
    setPreviousPsychiatristData([]);
    setPsychiatristCurrentPage(0);
    setPsychiatristTotalPages(0);
    setPsychiatristTotalElements(0);
    setSelectedPsychiatristHistory(null);
    setShowPsychiatristDetailModal(false);
    setShowPopup(true);

    if (selectedPatient) {
      const hospitalId =
        selectedPatient.hospitalId ||
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId");
      fetchPreviousPsychiatristHistory(
        selectedPatient.patientId,
        hospitalId,
        0,
        psychiatristPageSize,
      );
    }
  };

  const handleCloseClinicalHistoryPopup = () => {
    setShowPopup(false);
    setSelectedHistoryType("");
    setShowPsychiatristDetailModal(false);
    setSelectedPsychiatristHistory(null);
  };

  const clearVitalFields = () => {
    setFormData((prev) => ({
      ...prev,
      height: "",
      weight: "",
      temperature: "",
      systolicBP: "",
      diastolicBP: "",
      pulse: "",
      bmi: "",
      rr: "",
      spo2: "",
      mlcCase: false,
    }));
  };

  function calculateBMI(weight, height) {
    if (!weight || !height) return "";

    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

    return bmi.toFixed(2);
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };

      if (
        (name === "weight" || name === "height") &&
        updated.height !== "" &&
        updated.weight !== ""
      ) {
        updated.bmi = calculateBMI(updated.weight, updated.height);
      }

      return updated;
    });

    if (
      errors[name] ||
      ((name === "weight" || name === "height") && errors.bmi)
    ) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
        ...((name === "weight" || name === "height") && { bmi: "" }),
      }));
    }
  };

  const showPopupMessage = (message, type = "info", onCloseCallback = null) => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null);
        if (onCloseCallback) onCloseCallback();
      },
    });
  };

  const hasValue = (value) =>
    value !== null && value !== undefined && String(value).trim() !== "";

  const isPositiveNumber = (value) => hasValue(value) && Number(value) > 0;

  const toNumberOrNull = (value) => {
    if (!hasValue(value)) return null;
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? null : numberValue;
  };

  const firstValue = (...values) => values.find((value) => hasValue(value));

  const hasOphthalmologyExaminationData = (visionData) => {
    if (!visionData || typeof visionData !== "object") return false;

    return Object.keys(visionData).length > 0;
  };

  const buildOphthalmologyExaminationPayload = (visionData) => {
    if (!hasOphthalmologyExaminationData(visionData)) return null;

    return {
      patientId: selectedPatient.patientId,
      visitId: selectedPatient.visitId,
      opdDate: getToday(),
      ...visionData,
    };
  };

  const selectedPatientDepartmentCode = String(
    selectedPatient?.deptCode ||
    selectedPatient?.departmentCode ||
    selectedPatient?.departmentName ||
    selectedPatient?.deptName ||
    "",
  )
    .trim()
    .toUpperCase();
  const shouldShowVisionExamination =
    isOphthalmologyDepartment ||
    selectedPatientDepartmentCode === OPHTHALMOLOGY_DEPARTMENT_CODE ||
    selectedPatientDepartmentCode.includes("OPHTH");
  const shouldShowDentalExamination =
    isDentalDepartment ||
    selectedPatientDepartmentCode === DENTAL_DEPARTMENT_CODE ||
    selectedPatientDepartmentCode.includes("DENT");
  const dentalDetails =
    shouldShowDentalExamination && dentalRef.current
      ? dentalRef.current.getDentalPayload?.()
      : null;

  // ─────────────────────────────────────────────────────────────────────────
  // validateSubmitForm — Vitals are now OPTIONAL (no mandatory / range checks)
  // ─────────────────────────────────────────────────────────────────────────
  const validateSubmitForm = () => {
    const nextErrors = {};
    const messages = [];

    const addError = (key, message) => {
      nextErrors[key] = message;
      messages.push(message);
    };

    // ❌ REMOVED: All vital mandatory + number/range + cross-field checks
    // (height, weight, temperature, systolicBP, diastolicBP, pulse, bmi, rr, spo2)

    const hasWorkingDiagnosis = hasValue(workingDiagnosis);
    const hasSelectedIcdDiagnosis = diagnosisItems.some((item) =>
      hasValue(item.icdDiagId),
    );
    const hasDiagnosis = hasWorkingDiagnosis || hasSelectedIcdDiagnosis;

    if (!hasDiagnosis) {
      addError("diagnosis", "Working diagnosis or ICD diagnosis is required.");
      addError(
        "workingDiagnosis",
        "Working diagnosis or ICD diagnosis is required.",
      );
    }

    if (
      !hasWorkingDiagnosis &&
      diagnosisItems.some(
        (item) => hasValue(item.icdDiagnosis) && !item.icdDiagId,
      )
    ) {
      addError(
        "diagnosis",
        "Please select a valid ICD diagnosis from the dropdown.",
      );
    }

    if (
      investigationItems.some(
        (item) => hasValue(item.displayValue) && !item.investigationId,
      )
    ) {
      addError(
        "investigation",
        "Please select a valid investigation from the dropdown.",
      );
    }

    const invalidInvestigationDateIndex = investigationItems.findIndex((item) =>
      isPastDate(item.date),
    );

    if (invalidInvestigationDateIndex !== -1) {
      addError(
        "investigationDate",
        `Investigation date cannot be in the past for row ${invalidInvestigationDateIndex + 1}.`,
      );
    }

    const invalidTreatment = treatmentItems.some((item) => {
      const rowStarted = [item.drugName, item.drugId].some(hasValue);

      if (!rowStarted) return false;

      return (
        !item.drugId ||
        !isPositiveNumber(item.dosage) ||
        !hasValue(item.frequency) ||
        !isPositiveNumber(item.days) ||
        !hasValue(item.instruction)
      );
    });

    if (invalidTreatment) {
      addError(
        "treatment",
        "Please complete drug, dosage, frequency, days and instruction for each selected treatment row.",
      );
    }

    if (followUps.followUpFlag) {
      if (!isPositiveNumber(followUps.noOfFollowDays)) {
        addError("noOfFollowDays", "Follow-up days must be greater than 0.");
      }

      if (!hasValue(followUps.followUpDate)) {
        addError("followUpDate", "Follow-up date is required.");
      }
    }

    if (admissionAdvised) {
      if (!hasValue(admissionDate)) {
        addError("admissionDate", "Admission date is required.");
      }
      if (!hasValue(admissionRemarks)) {
        addError("admissionRemarks", "Admission remarks is required.");
      }
      if (!hasValue(wardCategory)) {
        addError("wardCategory", "Ward category is required.");
      }
      if (!hasValue(admissionCareLevel)) {
        addError("admissionCareLevel", "Admission care level is required.");
      }
      if (!hasValue(wardName)) {
        addError("wardName", "Ward is required.");
      }
    }

    if (surgeryStartTime || surgeryEndTime) {
      if (!surgeryStartTime || !surgeryEndTime) {
        showPopup(
          "Both Start Time and End Time are required when scheduling surgery",
          "error",
        );
        return;
      }

      if (!validateSurgeryTimes(surgeryStartTime, surgeryEndTime)) {
        showPopup("Surgery end time must be after start time", "error");
        return;
      }
    }

    // ─── Referral validation (new enhanced flow) ──────────────────────
    if (referralAdvised) {
      if (!referralType) {
        addError("referralType", "Please select Internal or External referral type.");
      } else if (referralType === "internal") {
        if (!hasValue(referralDepartmentId)) {
          addError("referralDepartmentId", "Specialty is required for internal referral.");
        }
        if (!hasValue(internalRefDoctorId)) {
          addError("internalRefDoctorId", "Doctor is required for internal referral.");
        }
        if (!hasValue(referralNotes)) {
          addError("referralNotes", "Referral notes is required.");
        }
      } else if (referralType === "external") {
        if (!hasValue(referralDepartmentId)) {
          addError("referralDepartmentId", "Specialty is required for external referral.");
        }
        if (!hasValue(externalReferredHospitalName)) {
          addError("referredHospitalName", "Hospital name is required for external referral.");
        }
        if (!hasValue(referralNotes)) {
          addError("referralNotes", "Referral notes is required.");
        }
      }
    }

    setErrors(nextErrors);

    if (messages.length > 0) {
      setExpandedSections((prev) => ({
        ...prev,
        vitalDetail: prev.vitalDetail,
        clinicalHistory:
          prev.clinicalHistory ||
          Boolean(nextErrors.patientSymptoms) ||
          Boolean(nextErrors.diagnosis || nextErrors.workingDiagnosis),
        diagnosis:
          prev.diagnosis ||
          Boolean(nextErrors.diagnosis || nextErrors.workingDiagnosis),
        investigation: prev.investigation || Boolean(nextErrors.investigation),
        treatment: prev.treatment || Boolean(nextErrors.treatment),
        admissionAdvice:
          prev.admissionAdvice ||
          [
            "admissionDate",
            "admissionRemarks",
            "wardCategory",
            "admissionCareLevel",
            "wardName",
          ].some((key) => nextErrors[key]),
        referral:
          prev.referral ||
          [
            "referralType",
            "referralDepartmentId",
            "internalRefDoctorId",
            "referredHospitalName",
            "referralNotes",
          ].some((key) => nextErrors[key]),
        followUp:
          prev.followUp ||
          ["noOfFollowDays", "followUpDate"].some((key) => nextErrors[key]),
      }));
      showPopupMessage(messages[0], "error");
      return false;
    }

    return true;
  };

  const validateSurgeryTimes = (startTime, endTime) => {
    if (!startTime || !endTime) return true;

    const [startHours, startMinutes] = startTime.split(":").map(Number);
    const [endHours, endMinutes] = endTime.split(":").map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    return endTotalMinutes > startTotalMinutes;
  };

  const handleWardNameChange = async (deptId) => {
    setWardName(deptId);

    const selectedWard = wardDepartments.find(
      (dept) => Number(dept.id) === Number(deptId),
    );

    if (selectedWard) {
      setOccupiedBeds(selectedWard.occupiedBed || "0");
      setVacantBeds(selectedWard.vacantBed || "0");
    }
    if (deptId) {
      try {
        const response = await getRequest(`${MAS_BED_COUNT}/${deptId}`);
        if (response?.status === 200 && response?.response) {
          setOccupiedBeds(response.response.occupied || "0");
          setVacantBeds(response.response.available || "0");
        }
      } catch (error) {
        console.error("Error fetching bed status:", error);
      }
    }

    if (errors.wardName) {
      setErrors((prev) => ({
        ...prev,
        wardName: "",
      }));
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // handleSubmit — updated with all the new payload fields
  // ─────────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateSubmitForm()) return;
    try {
      setIsSubmitting(true);

      let pregnancyData = null;
      if (
        selectedPatient?.gender?.toLowerCase() === "female" &&
        pregnancyRef.current &&
        pregnancyRef.current.getData
      ) {
        pregnancyData = pregnancyRef.current.getData();
      }

      let visionExaminationData = null;
      if (visionRef.current && visionRef.current.getData) {
        visionExaminationData = visionRef.current.getData();
      }
      const ophthalmologyExaminationDetails = shouldShowVisionExamination
        ? buildOphthalmologyExaminationPayload(visionExaminationData || {})
        : null;

      let entExaminationDetails = null;
      if (isEntDepartment && earExaminationRef.current) {
        entExaminationDetails = earExaminationRef.current.getData();
      }

      let obgDetailsData = null;
      if (isObgynDepartment && obgDetailsRef.current) {
        obgDetailsData = obgDetailsRef.current.getData();
      }

      const icdDiagList = diagnosisItems
        .filter((item) => hasValue(item.icdDiagId))
        .map((item) => ({
          icdId: item.icdDiagId,
          icdDiagnosisName: item.icdDiagnosis || "",
        }));

      const invalidInvestigation = investigationItems.some(
        (item) => item.displayValue?.trim() && !item.investigationId,
      );

      if (invalidInvestigation) {
        showPopupMessage(
          "Please select a valid investigation from the dropdown before saving.",
          "error",
        );
        return;
      }

      const investigationList = investigationItems
        .filter((item) => item.investigationId)
        .map((item) => ({
          investigationId: item.investigationId,
          investigationName: item.displayValue,
          investigationDate: item.date,
        }));

      const validSurgeryItems = getValidSurgeryItems();

      // ─── Surgery Advice payload (Advise vs Schedule) ────────────────
      // surgeryLevel: "MAJOR" when Major radio is selected, "MINOR" when
      // the Minor radio is selected.
      const surgeryLevelForPayload = String(
        surgeryType || "major",
      ).toUpperCase();

      let surgeryAdvicePayload = null;

      if (surgeryActionType === "advise") {
        surgeryAdvicePayload = {
          surgeryActionType: "a",
          surgeryAdvise: surgeryAdviseText || null,
          surgeryLevel: surgeryLevelForPayload,
          otId: null,
          surgeryDate: null,
          surgeryStartTime: null,
          surgeryEndTime: null,
          surgeryDetails: [],
        };
      } else if (surgeryActionType === "schedule") {
        const hasScheduleData =
          selectedOT ||
          surgeryDate ||
          surgeryStartTime ||
          surgeryEndTime ||
          validSurgeryItems.length > 0;

        if (hasScheduleData) {
          surgeryAdvicePayload = {
            surgeryActionType: "s",
            surgeryAdvise: null,
            surgeryLevel: surgeryLevelForPayload,
            otId: selectedOT || null,
            surgeryDate: surgeryDate || null,
            surgeryStartTime: surgeryStartTime || null,
            surgeryEndTime: surgeryEndTime || null,
            surgeryDetails: validSurgeryItems.map((item) => ({
              surgeryId: item.surgeryId,
              surgeryName: item.surgeryName,
            })),
          };
        }
      }

      // Treat surgery as "has data" if any schedule/advise data exists
      const hasSurgeryData =
        surgeryActionType === "advise" ||
        (surgeryActionType === "schedule" &&
          (selectedOT ||
            surgeryDate ||
            surgeryStartTime ||
            surgeryEndTime ||
            validSurgeryItems.length > 0));

      const treatmentList = treatmentItems
        .filter((item) => {
          const hasDrug =
            item.drugId || (item.drugName && item.drugName.trim());
          const hasDosage = item.dosage && item.dosage.toString().trim();
          const hasFrequency = item.frequency && item.frequency.trim();
          const hasDays = item.days && item.days.toString().trim();
          const hasInstruction = item.instruction && item.instruction.trim();

          return (
            hasDrug && hasDosage && hasFrequency && hasDays && hasInstruction
          );
        })
        .map((item) => {
          const freq = allFrequencies.find(
            (f) =>
              f.frequencyName == item.frequency ||
              Number(f.frequencyId) == Number(item.frequency),
          );
          return {
            itemId: item.drugId,
            dosage: item.dosage,
            frequency: item.frequency || "",
            days: item.days,
            total: item.total,
            instraction: item.instruction,
          };
        });

      const selectedWardCategory = wardCategories.find(
        (category) => Number(category.categoryId) === Number(wardCategory),
      );
      const selectedWard = wardDepartments.find(
        (ward) => Number(ward.id) === Number(wardName),
      );
      const mappedDepartmentId = toNumberOrNull(
        firstValue(
          sessionStorage.getItem("departmentId"),
          localStorage.getItem("departmentId"),
        ),
      );
      const mappedHospitalId = toNumberOrNull(
        firstValue(
          sessionStorage.getItem("hospitalId"),
          localStorage.getItem("hospitalId"),
        ),
      );
      const mappedDoctorId = toNumberOrNull(
        firstValue(
          searchFilters.doctorList,
          sessionStorage.getItem("userId"),
          localStorage.getItem("userId"),
        ),
      );

      if (!mappedDepartmentId || !mappedHospitalId || !mappedDoctorId) {
        showPopupMessage(
          "Department, hospital and doctor details are required before submitting.",
          "error",
        );
        return;
      }

      const dentalDetailsPayload =
        dentalDetails
          ? {
            ...dentalDetails,
            patientId: selectedPatient.patientId,
            visitId: selectedPatient.visitId,
            proceduresDetails: dentalDetails.proceduresDetails
              ? {
                patientId: selectedPatient.patientId,
                visitId: selectedPatient.visitId,
                departmentId: mappedDepartmentId,
                hospitalId: mappedHospitalId,
                doctorId: mappedDoctorId,
                diagnosis: workingDiagnosis,
                procedureTypeCode: "DENTAL",
                procedureDetails: dentalDetails.proceduresDetails,
              }
              : null,
          }
          : null;

      // ─── Build referral payload fields (new enhanced flow) ───────────
      const referralPayload = referralAdvised
        ? {
          referralFlag: FLAG.FLAG_Y,
          referralType: referralType === "internal" ? "i" : "e",
          referralDepartmentId: toNumberOrNull(referralDepartmentId),
          internalRefDoctorId:
            referralType === "internal"
              ? toNumberOrNull(internalRefDoctorId)
              : null,
          referralDoctorName:
            referralType === "external"
              ? externalReferralDoctorName || null
              : null,
          referredHospitalName:
            referralType === "external"
              ? externalReferredHospitalName || null
              : null,
          referralRemarks: referralNotes || null,
        }
        : {
          referralFlag: FLAG.FLAG_N,
          referralType: null,
          referralDepartmentId: null,
          internalRefDoctorId: null,
          referralDoctorName: null,
          referredHospitalName: null,
          referralRemarks: null,
        };

      const payload = {
        opdPatientDetailId: vitalsAvailable
          ? opdVitalsData.opdPatientDetailsId
          : null,
        patientId: selectedPatient.patientId,
        visitId: selectedPatient.visitId,
        departmentId: mappedDepartmentId,
        hospitalId: mappedHospitalId,
        doctorId: mappedDoctorId,

        patientSignsSymptoms: formData.patientSymptoms ?? null,
        clinicalExamination: formData.clinicalExamination ?? null,
        presentHistory: formData.presentHistory ?? null,
        pastMedicalHistory: formData.pastMedicalHistory ?? null,
        allergyHistory: formData.allergyHistory ?? null,

        ...(shouldShowVisionExamination && {
          ophthalmologyExaminationDetails,
        }),

        ...(shouldShowDentalExamination &&
          dentalDetailsPayload && {
          dentalDetails: dentalDetailsPayload,
        }),

        ...(isObgynDepartment &&
          obgDetailsData && {
          opdObgDetailsRequest: obgDetailsData,
        }),

        ...(isEntDepartment &&
          entExaminationDetails && {
          entExaminationDetails: entExaminationDetails,
        }),

        ...(selectedPatient?.gender?.toLowerCase() === "female" &&
          pregnancyData && {
          pregnancyDetails: pregnancyData,
        }),

        ...(psychiatristAssessment?.topicId && {
          topicId: Number(psychiatristAssessment.topicId),
          details: psychiatristAssessment.details || [],
        }),

        height: formData.height,
        weight: formData.weight,
        pulse: formData.pulse,
        temperature: formData.temperature,
        rr: formData.rr,
        bmi: formData.bmi,
        spo2: formData.spo2,
        bpSystolic: formData.systolicBP,
        bpDiastolic: formData.diastolicBP,
        mlcFlag: formData.mlcCase ? FLAG.FLAG_Y : FLAG.FLAG_N,

        workingDiagnosis: workingDiagnosis,
        icdDiagnosis: icdDiagList,

        labFlag: labFlag,
        radioFlag: radioFlag,
        investigation: investigationList,

        treatment: treatmentList,
        treatmentAdvice: generalTreatmentAdvice,
        surgeryAdvice: hasSurgeryData ? surgeryAdvicePayload : null,

        procedureCare: procedureCareItems
          .filter(
            (item) =>
              item.id &&
              item.name &&
              item.name.trim() !== "" &&
              item.frequency &&
              String(item.frequency).trim() !== "" &&
              item.days &&
              String(item.days).trim() !== "" &&
              item.remarks &&
              String(item.remarks).trim() !== "",
          )
          .map((item) => ({
            procedureId: Number(item.id),
            procedureName: item.name,
            frequencyId: Number(item.frequency),
            noOfDays: Number(item.days),
            remarks: item.remarks,
            patientId: selectedPatient.patientId,
            visitId: selectedPatient.visitId,
            departmentId: mappedDepartmentId,
            hospitalId: mappedHospitalId,
            doctorId: mappedDoctorId,
            diagnosis: workingDiagnosis,
          })),

        doctorRemarks: doctorRemarksText,

        followUpFlag: followUps.followUpFlag ? FLAG.FLAG_Y : FLAG.FLAG_N,
        followUpDate:
          followUps.followUpFlag && followUps.followUpDate
            ? new Date(followUps.followUpDate).toISOString()
            : null,
        followUpDays: followUps.followUpFlag
          ? Number(followUps.noOfFollowDays)
          : 0,

        admissionFlag: admissionAdvised ? FLAG.FLAG_Y : FLAG.FLAG_N,
        admissionAdvisedDate:
          admissionAdvised && admissionDate
            ? new Date(admissionDate).toISOString()
            : null,
        admissionRemarks: admissionAdvised ? admissionRemarks : null,
        admissionCareLevel: admissionAdvised
          ? Number(selectedWardCategory?.careId ?? admissionCareLevel)
          : null,
        admissionWardCategory: admissionAdvised
          ? Number(selectedWardCategory?.categoryId ?? wardCategory)
          : null,
        admissionWard: admissionAdvised
          ? Number(selectedWard?.id ?? wardName)
          : null,
        admissionPriority: admissionAdvised ? admissionPriority : null,

        // ─── Enhanced referral fields ─────────────────────────────────
        ...referralPayload,

        // Keep old fields too (may still be required by backend)
        referralDate: referralAdvised
          ? new Date().toISOString()
          : null,
        referTo:
          referralAdvised && referralType
            ? referralType === "internal"
              ? "Internal"
              : "External"
            : null,
      };

      console.log("surgeryType:", surgeryType);
      console.log("surgeryLevelForPayload:", surgeryLevelForPayload);
      console.log("surgeryAdvicePayload:", surgeryAdvicePayload);
      console.log("Final payload:", payload);

      const response = await postRequest(
        `${OPD_CREATE_PATIENT_DETAILS}`,
        payload,
      );

      if (response?.status === 200 || response?.success === true) {
        const indentMId = response.response?.indentMId;
        const visitId = response.response?.visitId || selectedPatient.visitId;

        const savedOpdPatientDetailsId = response.response.opdPatientDetailsId;
        const savedOpdDate = response.response.opdDate;

        showConfirmationPopup(
          "Patient consultation submitted successfully!",
          "success",
          () => {
            navigate("/ViewDownloadReportWithAbhaLink", {
              state: {
        reportUrl: `${OPD_CASE_SHEET_REPORT}?visitId=${visitId}`,
        returnPath:window.location.pathname,
        title: INDENT_SAVE_TITLE,
        fileName: INDENT_SAVE_FILE_NAME,
        patient: selectedPatient,
        isAbhaLinked: selectedPatient?.isAbhaLinked === true, // or selectedPatient?.isAbhaLinked
        source: OPD_SOURCE_TYPE,
        sourceId: savedOpdPatientDetailsId, // <--- Passed from response (428)
        orderDate: savedOpdDate,           // <--- Passed from response (Your OPD Date)
      },
            });
            handleBackToList();
          },
          () => {
            fetchWaitingList();
            handleBackToList();
          },
          "View Report",
          "Back to List",
        );
      } else {
        showConfirmationPopup(
          "Updated but unexpected response received.",
          "error",
          null,
          null,
          "OK",
          "Close",
        );
      }
    } catch (error) {
      console.error("Update Error:", error);
      showConfirmationPopup(
        "Failed to Submit Data. Please try again.",
        "error",
        null,
        null,
        "OK",
        "Close",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkOTAvailability = async (otId, date) => {
    if (!otId || !date) return true;

    try {
      const departmentId =
        sessionStorage.getItem("departmentId") ||
        localStorage.getItem("departmentId");

      if (!departmentId) {
        console.warn("Department ID not found");
        return true;
      }

      const url = `${CHECK_DAY_AVAILABLE_VALIDITY}?departmentId=${departmentId}&otId=${otId}&date=${date}`;

      const response = await getRequest(url);

      if (response?.status === 404) {
        showPopupMessage("The OT is not configured for this day", "error");
        setSurgeryTime("");
        return false;
      }

      if (response?.status === 200 && response?.response) {
        return true;
      }

      return true;
    } catch (error) {
      console.error("Error checking OT availability:", error);
      return true;
    }
  };

  const handleResetForm = () => {
    setFormData({
      height: "",
      weight: "",
      temperature: "",
      systolicBP: "",
      diastolicBP: "",
      pulse: "",
      bmi: "",
      rr: "",
      spo2: "",
      patientSymptoms: "",
      clinicalExamination: "",
      mlcCase: false,
      presentHistory: "",
      pastMedicalHistory: "",
      allergyHistory: "",
    });

    if (pregnancyRef.current) {
      pregnancyRef.current.resetForm();
    }

    setDiagnosisItems([
      {
        icdDiagId: "",
        icdDiagnosis: "",
        communicableDisease: false,
        infectiousDisease: false,
      },
    ]);

    setGeneralTreatmentAdvice("");
    setReferralNotes("");
    setReferralData(defaultReferralData);
    setFollowUps({
      noOfFollowDays: "",
      followUpFlag: false,
      followUpDate: getToday(),
    });

    setSelectedTreatmentTemplateIds(new Set());
    setSelectedTemplateIds(new Set());

    setDoctorRemarksText("");

    setAdmissionAdvised(false);
    setAdmissionDate("");
    setAdmissionRemarks("");
    setWardCategory("");
    setAdmissionCareLevel("");
    setWardName("");
    setAdmissionPriority("Normal");
    setOccupiedBeds(0);
    setVacantBeds(0);

    setWorkingDiagnosis("");

    setInvestigationItems([
      {
        investigationId: "",
        templateIds: [],
        name: "",
        date: getToday(),
      },
    ]);

    resetSurgeryFields();

    setTreatmentItems([
      {
        treatmentId: null,
        drugId: "",
        drugName: "",
        dispUnit: "",
        dosage: "",
        frequency: "",
        days: "",
        total: "",
        instruction: "",
        stock: "0",
        templateId: "",
      },
    ]);

    setSelectedOT("");
    setSurgeryDate("");
    setSurgeryTime("");
    setSurgeryItems([createEmptySurgeryItem()]);
    setSurgerySearchInput("");
    surgeryMasterLoadedRef.current = false;

    setPsychiatristAssessment(null);

    // Reset referral enhanced state
    setReferralAdvised(false);
    setReferralType("");
    setReferralDepartmentId("");
    setReferralDoctors([]);
    setInternalRefDoctorId("");
    setExternalReferralDoctorName("");
    setExternalReferredHospitalName("");

    // Reset surgery action type
    setSurgeryActionType("");
    setSurgeryAdviseText("");

    setErrors({});
  };

  const handleRelease = (patientId) => {
    setWaitingList((prevList) => {
      const updatedList = [...prevList];

      const index = updatedList.findIndex((item) => item.id === patientId);
      if (index === -1) return prevList;

      const itemToMove = { ...updatedList[index], visitStatus: "released" };

      updatedList.splice(index, 1);

      const targetIndex = Math.min(5, updatedList.length);

      updatedList.splice(targetIndex, 0, itemToMove);

      const totalPagesNow = Math.ceil(updatedList.length / itemsPerPage);
      const firstIndexOfPage = (currentPage - 1) * itemsPerPage;

      if (firstIndexOfPage >= updatedList.length && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }

      return updatedList;
    });
  };

  const handleClose = async (visitId) => {
    try {
      const response = await putRequest(
        `${OPD_PATIENT}/changeStatusForClose/${visitId}/x`,
      );

      if (response?.status === 200) {
        showPopupMessage("Update successfully.", "success");
        setWaitingList((prevList) => {
          const updatedList = prevList.filter(
            (item) => item.visitId !== visitId,
          );

          const nextTotalPages = Math.max(
            1,
            Math.ceil(updatedList.length / DEFAULT_ITEMS_PER_PAGE),
          );
          if (currentPage > nextTotalPages) {
            setCurrentPage(nextTotalPages);
          }

          return updatedList;
        });
        setTotalRecords((prev) => Math.max(0, prev - 1));
      } else {
        showPopupMessage("Failed to update. Please try again.", "error");
      }
    } catch (error) {
      showPopupMessage("Failed to update. Please try again.", "error");
    }
  };

  const handleCloseRequest = (visitId) => {
    Swal.fire({
      title: "Confirm Close",
      text: CANCEL_PATIENT_CONFIRMATION,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "Cancel",
      reverseButtons: false,
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        handleClose(visitId);
      }
    });
  };

  const handleCreateTemplate = () => {
    setShowCreateTemplateModal(true);
    setTemplateName("");
    setInvestigationItems([{ displayValue: "", date: getToday() }]);
  };

  const handleUpdateTemplate = () => {
    setShowUpdateTemplateModal(true);
    setUpdateTemplateSelection("Select..");
  };

  const handleAddInvestigationItem = () => {
    setInvestigationItems((prev) => [
      ...prev,
      { displayValue: "", date: getToday() },
    ]);
  };

  const handleRemoveInvestigationItem = (index) => {
    const itemToRemove = investigationItems[index];
    const onlyOneRow = investigationItems.length === 1;
    const isEmptyRow =
      !itemToRemove.displayValue &&
      (!itemToRemove.templateIds || itemToRemove.templateIds.length === 0) &&
      !itemToRemove.date;

    if (onlyOneRow && isEmptyRow) {
      return;
    }

    let updatedItems = investigationItems.filter((_, i) => i !== index);

    if (onlyOneRow) {
      updatedItems = [
        { id: null, templateIds: [], displayValue: "", date: getToday() },
      ];
    }

    setInvestigationItems(updatedItems);
  };

  const handleInvestigationItemChange = (index, field, value) => {
    const newItems = [...investigationItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setInvestigationItems(newItems);
  };

  const handleSaveTemplate = () => {
    if (templateName.trim()) {
      setTemplates([...templates, templateName]);
      setShowCreateTemplateModal(false);
      setTemplateName("");
      setInvestigationItems([{ displayValue: "", date: getToday() }]);
    }
  };

  const handleResetTemplate = () => {
    setTemplateName("");
    setInvestigationItems([{ displayValue: "", date: getToday() }]);
  };

  const handleCloseModal = () => {
    setShowCreateTemplateModal(false);
    setShowUpdateTemplateModal(false);
    setShowTreatmentAdviceModal(false);
    setTemplateName("");
    setInvestigationItems([{ displayValue: "", date: getToday() }]);
    setUpdateTemplateSelection("Select..");
    setTreatmentAdviceSelection("");
    setSelectedTreatmentAdviceItems([]);
    setTreatmentAdviceModalType("");
  };

  const handleAddDiagnosisItem = () => {
    setDiagnosisItems([
      ...diagnosisItems,
      {
        icdDiagId: "",
        icdDiagnosis: "",
        communicableDisease: false,
        infectiousDisease: false,
      },
    ]);
  };

  const handleRemoveDiagnosisItem = (index) => {
    const itemToRemove = diagnosisItems[index];
    const onlyOneRow = diagnosisItems.length === 1;
    const isEmptyRow =
      !itemToRemove.icdDiagId &&
      !itemToRemove.icdDiagnosis &&
      !itemToRemove.communicableDisease &&
      !itemToRemove.infectiousDisease;

    if (onlyOneRow && isEmptyRow) {
      return;
    }

    let newItems = diagnosisItems.filter((_, i) => i !== index);

    if (onlyOneRow) {
      newItems = [
        {
          id: null,
          icdDiagId: "",
          icdDiagnosis: "",
          communicableDisease: false,
          infectiousDisease: false,
        },
      ];
    }

    setDiagnosisItems(newItems);
  };

  const handleDiagnosisChange = (index, field, value) => {
    const newItems = [...diagnosisItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setDiagnosisItems(newItems);
  };

  const handleAddTreatmentItem = () => {
    setTreatmentItems([
      ...treatmentItems,
      {
        drugName: "",
        dispUnit: "",
        dosage: "",
        frequency: "",
        days: "",
        total: "",
        instruction: "",
        stock: "0",
        treatmentId: "",
      },
    ]);
  };

  const calculateTotal = (item) => {
    if (!item.frequency || item.itemClassId == null) {
      return "";
    }

    const dosage = Number(item.dosage);
    const days = Number(item.days);

    if (dosage === 0 || days === 0) {
      return "0";
    }

    if (isNaN(dosage) || isNaN(days)) {
      return "";
    }

    const selectedFrequency = allFrequencies.find(
      (f) =>
        f.frequencyName === item.frequency ||
        Number(f.frequencyId) === Number(item.frequency),
    );

    const frequencyMultiplier = selectedFrequency
      ? Number(selectedFrequency.feq)
      : 1;

    let total = 0;
    if (DRUG_TYPE.SOLID.includes(Number(item.itemClassId))) {
      total = Math.ceil(dosage * frequencyMultiplier * days);
    } else if (DRUG_TYPE.LIQUID.includes(Number(item.itemClassId))) {
      const qtyPerUnit = Number(item.aDispQty) || 1;

      total = Math.ceil((dosage * frequencyMultiplier * days) / qtyPerUnit);
    } else {
      total = 1;
    }

    return total.toString();
  };

  const mapCurrentMedication = (item, index) => ({
    id:
      item.id ??
      item.treatmentId ??
      item.opdTreatmentId ??
      item.itemId ??
      item.drugId ??
      `current-med-${index}`,
    drugId: item.drugId ?? item.itemId ?? "",
    drugName:
      item.drugName ??
      item.itemName ??
      item.nomenclature ??
      item.displayValue ??
      "",
    dosageUnit: item.dosageUnit ?? "",
    dispUnit: item.dispUnit ?? item.dispUnitName ?? item.dispU ?? "",
    dosage: item.dosage ?? "",
    days: item.days ?? item.noOfDays ?? "",
    frequency:
      item.frequency ??
      item.frequencyName ??
      item.frequencyCode ??
      item.frequencyId ??
      "",
    total: item.total ?? item.totalQty ?? "",
    stock: item.stock ?? item.stocks ?? "0",
    prescribedBy: item.prescribedBy ?? item.doctorName ?? "",
    department: item.department ?? item.departmentName ?? "",
    prescribedDate:
      item.prescribedDate ?? item.createdDate ?? item.opdDate ?? "",
    instruction: item.instruction ?? "",
    itemClassId: item.itemClassId ?? null,
    aDispQty: item.aDispQty ?? item.adispQty ?? 1,
  });

  const getCurrentMedicationSource = (data) =>
    data?.currentMedications ??
    data?.medications ??
    data?.treatments ??
    data?.treatment ??
    data?.opdTreatments ??
    data?.opdTreatmentList ??
    [];

  const addCurrentMedicationToTreatment = async (medication) => {
    const sourceDrugId = medication?.drugId ?? medication?.itemId ?? "";
    if (!medication?.drugName && !sourceDrugId) return;

    const itemDetails = sourceDrugId
      ? await fetchDrugDetailsById(sourceDrugId)
      : null;
    const normalizedDrug = itemDetails || medication;

    const resolvedDrugName =
      normalizedDrug.nomenclature ||
      normalizedDrug.itemName ||
      normalizedDrug.name ||
      medication.drugName ||
      "";

    const resolvedDispUnit =
      normalizedDrug.dosageUnit ||
      normalizedDrug.dispUnitName ||
      normalizedDrug.unitAuName ||
      normalizedDrug.dispUnit ||
      normalizedDrug.dispU ||
      medication.dosageUnit ||
      medication.dispUnit ||
      "";

    const resolvedStock =
      normalizedDrug.requestedDeptStocks ??
      normalizedDrug.currentDeptStocks ??
      normalizedDrug.stock ??
      medication.requestedDeptStocks ??
      medication.currentDeptStocks ??
      medication.stock ??
      "0";

    const resolvedItemClassId =
      normalizedDrug.itemClassId ?? medication.itemClassId ?? null;

    const resolvedADispQty =
      normalizedDrug.adispQty ??
      normalizedDrug.aDispQty ??
      medication.aDispQty ??
      1;

    setTreatmentItems((prev) => {
      const alreadyAdded = prev.some((item) => {
        if (sourceDrugId && item.drugId === sourceDrugId) return true;
        return (
          item.drugName?.trim().toLowerCase() ===
          resolvedDrugName.trim().toLowerCase()
        );
      });

      if (alreadyAdded) {
        showPopupMessage(
          "Selected medication is already added in treatment.",
          "info",
        );
        return prev;
      }

      const repeatedItem = {
        treatmentId: null,
        drugId: sourceDrugId || normalizedDrug.itemId || "",
        drugName: resolvedDrugName,
        dispUnit: resolvedDispUnit,
        dosage: medication.dosage ?? "",
        frequency: medication.frequency ?? "",
        days: medication.days ?? "",
        total: medication.total ?? "",
        instruction: medication.instruction ?? "",
        stock: resolvedStock,
        requestedDeptStocks: resolvedStock,
        templateId: "",
        itemClassId: resolvedItemClassId,
        aDispQty: resolvedADispQty,
      };

      if (isOnlyDefaultTreatmentRow(prev)) {
        return [repeatedItem];
      }

      return [...prev, repeatedItem];
    });
  };

  const handleCurrentMedicationAction = (medication, action) => {
    setCurrentMedicationActions((prev) => ({
      ...prev,
      [medication.id]: prev[medication.id] === action ? "" : action,
    }));

    if (
      action === "repeat" &&
      currentMedicationActions[medication.id] !== action
    ) {
      addCurrentMedicationToTreatment(medication);
    }
  };

  const handleRemoveTreatmentItem = (index) => {
    const itemToRemove = treatmentItems[index];
    const isLastRow = index === treatmentItems.length - 1;
    const onlyOneRow = treatmentItems.length === 1;
    const isEmptyRow =
      !itemToRemove.drugName &&
      !itemToRemove.dispUnit &&
      !itemToRemove.dosage &&
      !itemToRemove.frequency &&
      !itemToRemove.days &&
      !itemToRemove.total &&
      !itemToRemove.instruction &&
      itemToRemove.stock === "0" &&
      !itemToRemove.treatmentId;

    if (onlyOneRow && isEmptyRow) {
      return;
    }

    let newItems = treatmentItems.filter((_, i) => i !== index);

    if (onlyOneRow) {
      newItems = [
        {
          drugName: "",
          dispUnit: "",
          dosage: "",
          frequency: "",
          days: "",
          total: "",
          instruction: "",
          stock: "0",
          treatmentId: "",
        },
      ];
    }

    setTreatmentItems(newItems);
  };

  const handleTreatmentChange = (index, field, value) => {
    const updated = [...treatmentItems];
    updated[index] = { ...updated[index], [field]: value };

    const recalcFields = [
      "dosage",
      "days",
      "frequency",
      "itemClassId",
      "aDispQty",
    ];

    if (recalcFields.includes(field)) {
      updated[index].total = calculateTotal(updated[index]);
    }

    setTreatmentItems(updated);
    if (errors.treatment) {
      setErrors((prev) => ({
        ...prev,
        treatment: "",
      }));
    }
  };

  const handleOpenTreatmentAdviceModal = (type) => {
    setTreatmentAdviceModalType(type);
    setShowTreatmentAdviceModal(true);
    setSelectedTreatmentAdviceItems([]);
  };

  const handleTreatmentAdviceCheckboxChange = (index) => {
    setSelectedTreatmentAdviceItems((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleSaveTreatmentAdvice = () => {
    const selected = selectedTreatmentAdviceItems
      .map((i) => treatmentAdviceTemplates[i])
      .join(", ");

    if (treatmentAdviceModalType === "general") {
      setGeneralTreatmentAdvice(selected);
    } else if (treatmentAdviceModalType === "procedure") {
      setProcedureTreatmentAdvice(selected);
    } else if (treatmentAdviceModalType === "physiotherapy") {
      setPhysiotherapyTreatmentAdvice(selected);
    }

    handleCloseModal();
  };

  useEffect(() => {
    if (expandedSections.surgeryAdvice && surgeryType) {
      surgeryMasterLoadedRef.current = false;
      fetchSurgeryMasterData();
    }
  }, [surgeryType]);

  useEffect(() => {
    if (investigationTypes.length > 0 && !investigationType) {
      const firstType = investigationTypes[0];
      setInvestigationType(firstType.id);

      if (firstType.name === "Laboratory") {
        setLabFlag(FLAG.FLAG_Y);
        setRadioFlag(FLAG.FLAG_N);
      } else if (firstType.name === "Radiology") {
        setRadioFlag(FLAG.FLAG_Y);
        setLabFlag(FLAG.FLAG_N);
      }
    }
  }, [investigationTypes]);

  const handleClearAllTreatmentTemplates = () => {
    setSelectedTreatmentTemplateIds(new Set());

    setTreatmentItems((prev) => {
      const updated = prev
        .map((item) => {
          const templateList = (item.templateId ?? "").trim();
          if (item.treatmentId != null) {
            return {
              ...item,
              templateId: "",
            };
          }

          if (templateList === "") {
            return {
              ...item,
              templateId: "",
            };
          }
          return null;
        })
        .filter((item) => item !== null);
      if (updated.length === 0) {
        return [
          {
            treatmentId: null,
            drugId: "",
            drugName: "",
            dispUnit: "",
            dosageUnit: "",
            dosage: "",
            frequency: "",
            days: "",
            total: "",
            instruction: "",
            stock: "",
            templateId: "",
          },
        ];
      }

      return updated;
    });
  };

  const handleAddProcedureCareItem = () => {
    setProcedureCareItems([
      ...procedureCareItems,
      {
        name: "",
        frequency: "",
        days: "",
        remarks: "",
      },
    ]);
    setProcedureCareErrors((prev) => [...prev, {}]);
  };

  const handleRemoveProcedureCareItem = (index) => {
    const itemToDelete = procedureCareItems[index];
    const onlyOneRow = procedureCareItems.length === 1;
    const isEmptyRow =
      !itemToDelete.procedureId &&
      !itemToDelete.procedureName &&
      !itemToDelete.frequencyId &&
      !itemToDelete.noOfDays &&
      !itemToDelete.remarks;

    if (onlyOneRow && isEmptyRow) {
      return;
    }

    let newItems = procedureCareItems.filter((_, i) => i !== index);

    if (onlyOneRow) {
      newItems = [
        {
          id: null,
          procedureId: null,
          procedureName: "",
          frequencyId: null,
          noOfDays: "",
          remarks: "",
        },
      ];
    }

    setProcedureCareItems(newItems);
    setProcedureCareErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProcedureCareChange = (index, field, value) => {
    const newItems = [...procedureCareItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setProcedureCareItems(newItems);
  };

  const handleAddPhysiotherapyItem = () => {
    setPhysiotherapyItems([
      ...physiotherapyItems,
      {
        name: "",
        frequency: "",
        days: "",
        remarks: "",
      },
    ]);
  };

  const getFreqDetails = (feqId) => {
    return allFrequencies.find((d) => d.frequencyId === feqId);
  };

  const handleTreatmentTemplateSelect = async (templateId) => {
    if (!templateId || templateId === "Select..") return;

    if (selectedTreatmentTemplateIds.has(templateId)) return;

    const template = opdTemplateData.find((t) => t.templateId == templateId);
    if (!template || !template.treatments) return;

    setTreatmentTemplateLoading(true);
    try {
      const hydratedTreatments = await Promise.all(
        template.treatments.map(async (t) => {
          const itemDetails = t.itemId
            ? await fetchDrugDetailsById(t.itemId)
            : null;
          const resolvedDrug = itemDetails || t;
          const resolvedDosageUnit =
            resolvedDrug.dosageUnit || t.dosageUnit || "";
          const resolvedDispUnit =
            resolvedDrug.dispUnitName ||
            resolvedDrug.unitAuName ||
            resolvedDrug.dispUnit ||
            resolvedDrug.dispU ||
            t.dispUnit ||
            "";
          const resolvedStock =
            resolvedDrug.requestedDeptStocks ??
            resolvedDrug.currentDeptStocks ??
            resolvedDrug.stock ??
            t.requestedDeptStocks ??
            t.currentDeptStocks ??
            t.stocks ??
            t.stock ??
            "0";

          return {
            ...t,
            dosageUnit: resolvedDosageUnit,
            dispUnit: resolvedDispUnit,
            stocks: resolvedStock,
            stock: resolvedStock,
            itemName:
              resolvedDrug.nomenclature ||
              resolvedDrug.itemName ||
              t.itemName ||
              "",
          };
        }),
      );

      setTreatmentItems((prevList) => {
        const updatedList = [...prevList];
        const existingDrugIds = updatedList.map((i) => i.drugId);

        const duplicateItems = [];
        const newItemsToAdd = [];

        hydratedTreatments.forEach((t) => {
          if (existingDrugIds.includes(t.itemId)) {
            duplicateItems.push(t);

            updatedList.forEach((row) => {
              if (row.drugId === t.itemId) {
                const oldIds = row.templateId ? row.templateId.split(",") : [];

                if (!oldIds.includes(String(templateId))) {
                  row.templateId = [...oldIds, String(templateId)].join(",");
                }
              }
            });
          } else {
            newItemsToAdd.push(t);
          }
        });

        if (duplicateItems.length > 0) {
          setDuplicateItems(duplicateItems);
          setShowDuplicatePopup(true);
        }

        const formattedNew = newItemsToAdd.map((t) => {
          const freName = getFreqDetails(t.frequencyId);
          const drugStock = t.stock ?? t.stocks ?? "0";

          const newItem = {
            treatmentId: null,
            drugId: t.itemId,
            drugName: t.itemName,
            dosageUnit: t?.dosageUnit ?? "",
            dispUnit: t?.dispUnit ?? "",
            dosage: t.dosage ?? "",
            frequency: freName?.frequencyName ?? "",
            days: t.noOfDays ?? "",
            instruction: t.instruction ?? "",
            stock: drugStock,
            requestedDeptStocks: drugStock,
            templateId: String(templateId),
            itemClassId: t?.itemClassId ?? null,
            aDispQty: t?.aDispQty ?? 1,
          };

          newItem.total = calculateTotal(newItem);
          return newItem;
        });

        if (isOnlyDefaultTreatmentRow(updatedList)) {
          return formattedNew;
        }

        return [...updatedList, ...formattedNew];
      });

      setSelectedTreatmentTemplateIds((prev) => new Set([...prev, templateId]));
      setSelectedTreatmentTemplateId("Select..");
    } finally {
      setTreatmentTemplateLoading(false);
    }
  };

  const handleAdmissionAdvisedChange = (e) => {
    const checked = e.target.checked;
    setAdmissionAdvised(checked);

    if (!checked) {
      setAdmissionDate("");
      setAdmissionRemarks("");
      setWardCategory("");
      setAdmissionCareLevel("");
      setAdmissionCareLevelName("");
      setWardName("");
      setWardDepartments([]);
      setAdmissionPriority("Normal");
      setOccupiedBeds("");
      setVacantBeds("");
    } else {
      setAdmissionDate((prev) => prev || getToday());
      setAdmissionPriority((prev) => prev || "Normal");
    }

    setErrors((prev) => ({
      ...prev,
      admissionDate: "",
      admissionRemarks: "",
      wardCategory: "",
      admissionCareLevel: "",
      wardName: "",
    }));
  };

  const handleFollowUpChange = (e) => {
    const checked = e.target.checked;

    setFollowUps({
      followUpFlag: checked,
      noOfFollowDays: checked ? followUps.noOfFollowDays : "",
      followUpDate: checked ? followUps.followUpDate || getToday() : "",
    });

    setErrors((prev) => ({
      ...prev,
      noOfFollowDays: "",
      followUpDate: "",
    }));
  };

  const handleRemovePhysiotherapyItem = (index) => {
    const itemToRemove = physiotherapyItems[index];
    const onlyOneRow = physiotherapyItems.length === 1;
    const isEmptyRow =
      !itemToRemove.name &&
      !itemToRemove.frequency &&
      !itemToRemove.days &&
      !itemToRemove.remarks;

    if (onlyOneRow && isEmptyRow) {
      return;
    }

    let newItems = physiotherapyItems.filter((_, i) => i !== index);

    if (onlyOneRow) {
      newItems = [
        {
          name: "",
          frequency: "",
          days: "",
          remarks: "",
        },
      ];
    }

    setPhysiotherapyItems(newItems);
  };

  const handlePhysiotherapyChange = (index, field, value) => {
    const newItems = [...physiotherapyItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setPhysiotherapyItems(newItems);
  };

  const createEmptySurgeryItem = () => ({
    surgeryId: null,
    surgeryName: "",
  });

  const handleAddSurgeryItem = () => {
    setSurgeryItems((prev) => [...prev, createEmptySurgeryItem()]);
  };

  const handleRemoveSurgeryItem = (index) => {
    if (surgeryItems.length === 1) {
      const newItems = [...surgeryItems];
      newItems[index] = createEmptySurgeryItem();
      setSurgeryItems(newItems);
      return;
    }
    const newItems = surgeryItems.filter((_, i) => i !== index);
    setSurgeryItems(newItems);
  };

  const handleSurgerySearchChange = (value, index) => {
    setSurgerySearchInput(value);
    setIsSurgeryDropdownVisible(true);
    setSelectedSurgeryIndex(index);

    const newItems = [...surgeryItems];
    newItems[index] = {
      ...newItems[index],
      surgeryName: value,
    };
    setSurgeryItems(newItems);
  };

  const handleSurgerySelect = (surgery, index) => {
    const duplicateIndex = surgeryItems.findIndex(
      (item, itemIndex) =>
        itemIndex !== index &&
        item.surgeryId &&
        Number(item.surgeryId) === Number(surgery.surgeryId),
    );

    if (duplicateIndex !== -1) {
      Swal.fire({
        icon: "warning",
        title: "Duplicate surgery",
        text: "This surgery is already selected in another row.",
      });
      return;
    }

    const newItems = [...surgeryItems];
    newItems[index] = {
      surgeryId: surgery.surgeryId,
      surgeryName: `${surgery.surgeryCode} - ${surgery.surgeryName}`,
    };
    setSurgeryItems(newItems);
    setSurgerySearchInput("");
    setIsSurgeryDropdownVisible(false);
  };

  const handleSurgeryChange = (index, field, value) => {
    const newItems = [...surgeryItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setSurgeryItems(newItems);
  };

  const getSelectedSurgeryIds = (currentIndex) =>
    surgeryItems
      .filter((_, index) => index !== currentIndex)
      .map((item) => item.surgeryId)
      .filter(Boolean)
      .map(Number);

  const handleSurgeryDateChange = async (dateValue) => {
    setSurgeryDate(dateValue);

    if (dateValue && selectedOT) {
      const isAvailable = await checkOTAvailability(
        selectedOT,
        dateValue,
      );
      if (!isAvailable) {
        setSurgeryDate("");
      }
    }
  };

  const handleOTChange = async (otId) => {
    setSelectedOT(otId);

    if (otId && surgeryDate) {
      const isAvailable = await checkOTAvailability(
        otId,
        surgeryDate,
      );
      if (!isAvailable) {
        setSurgeryDate("");
        setSelectedOT("");
      }
    }
  };

  const getValidSurgeryItems = () =>
    surgeryItems.filter(
      (item) =>
        item.surgeryId &&
        item.surgeryName &&
        item.surgeryName.trim() !== "",
    );

  const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
  const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
  const currentItems = waitingList.slice(indexOfFirst, indexOfLast);

  const calculateFollowUpDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + Number(days || 0));
    return date.toISOString().split("T")[0];
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Priority-1":
        return "bg-danger text-white";
      case "Priority-2":
        return "bg-warning text-dark";
      case "Priority-3":
        return "bg-success text-white";
      default:
        return "bg-secondary text-white";
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Referral data fetchers
  // ─────────────────────────────────────────────────────────────────────────
  const fetchReferralSpecialties = async () => {
    if (referralSpecialties.length > 0) return;
    try {
      setReferralSpecialtyLoading(true);
      const hospitalId =
        sessionStorage.getItem("hospitalId") ||
        localStorage.getItem("hospitalId") ||
        "1";
      const response = await getRequest(
        `${ALL_DEPARTMENT}/1`,
      );

      if (response?.status === 200 && Array.isArray(response.response)) {
        // Filter departments with departmentTypeId === 5
        const filtered = response.response.filter(
          (dept) => Number(dept.departmentTypeId) === 5,
        );
        setReferralSpecialties(filtered);
      } else {
        setReferralSpecialties([]);
      }
    } catch (error) {
      console.error("Error fetching referral specialties:", error);
      setReferralSpecialties([]);
    } finally {
      setReferralSpecialtyLoading(false);
    }
  };

  const fetchReferralDoctors = async (departmentId) => {
    if (!departmentId) {
      setReferralDoctors([]);
      return;
    }
    try {
      setReferralDoctorLoading(true);
      const response = await getRequest(
        `${DOCTOR_BY_SPECIALITY}${departmentId}`,
      );

      if (response?.status === 200 && Array.isArray(response.response)) {
        setReferralDoctors(response.response);
      } else {
        setReferralDoctors([]);
      }
    } catch (error) {
      console.error("Error fetching referral doctors:", error);
      setReferralDoctors([]);
    } finally {
      setReferralDoctorLoading(false);
    }
  };

  const handleReferralAdvisedToggle = async (e) => {
    const checked = e.target.checked;
    setReferralAdvised(checked);

    if (checked) {
      await fetchReferralSpecialties();
    } else {
      // Reset everything
      setReferralType("");
      setReferralDepartmentId("");
      setReferralDoctors([]);
      setInternalRefDoctorId("");
      setExternalReferralDoctorName("");
      setExternalReferredHospitalName("");
      setReferralNotes("");
    }
  };

  const handleReferralTypeChange = (type) => {
    setReferralType(type);
    // Reset dependent fields when switching
    setReferralDepartmentId("");
    setReferralDoctors([]);
    setInternalRefDoctorId("");
    setExternalReferralDoctorName("");
    setExternalReferredHospitalName("");
  };

  const handleReferralSpecialtyChange = async (deptId) => {
    setReferralDepartmentId(deptId);
    setInternalRefDoctorId("");
    setReferralDoctors([]);

    if (deptId) {
      // Fetch doctors only for internal
      if (referralType === "internal") {
        await fetchReferralDoctors(deptId);
      }
    }
  };

  if (showDetailView && selectedPatient) {
    return (
      <div className="content-wrapper">
        <div className="row">
          <div className="col-12 grid-margin stretch-card">
            <div className="card form-card">
              <div className="card-header">
                <div className="d-flex align-items-center gap-1">
                  <button className="btn-back" title="Back to List" onClick={handleBackToList}><i className="icofont-arrow-left"></i></button>
                  <h4 className="card-title p-2 mb-0">Patient Consultation - {selectedPatient.patientName}</h4>
                </div>
              </div>

              {popupMessage && (
                <Popup
                  message={popupMessage.message}
                  type={popupMessage.type}
                  onClose={popupMessage.onClose}
                />
              )}

              <DuplicatePopup
                show={showDuplicatePopup}
                duplicates={duplicateItems}
                onClose={() => setShowDuplicatePopup(false)}
              />


              <div className="card-body pt-1 forHeader">

                {/* Personal Details Section */}
                <div className="mb-3 mt-2">
                  <h4 className="fw-bold mb-2">Personal Details</h4>
                  <div className="row g-2 align-items-center">
                    <div className="col-md-10">
                      <div className="row g-2">
                        <div className="col-md-4">
                          <label className="form-label mb-1" htmlFor="mobileNo">
                            Mobile No.
                          </label>
                          <input
                            type="text"
                            id="mobileNo"
                            name="mobileNo"
                            value={selectedPatient.mobileNo || ""}
                            className="form-control"
                            maxLength={10}
                            placeholder="Enter Mobile Number"
                            readOnly
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label mb-1" htmlFor="gender">
                            Gender
                          </label>
                          <input
                            type="text"
                            id="gender"
                            name="gender"
                            value={selectedPatient.gender || ""}
                            className="form-control"
                            placeholder="Select"
                            readOnly
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label mb-1" htmlFor="relation">
                            Relation
                          </label>
                          <input
                            type="text"
                            id="relation"
                            value={selectedPatient.relation || ""}
                            name="relation"
                            className="form-control"
                            placeholder="Select"
                            readOnly
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label mb-1" htmlFor="dob">
                            DOB
                          </label>
                          <input
                            type="text"
                            id="dob"
                            value={formatDateForDisplay(selectedPatient.dob)}
                            name="dob"
                            className="form-control"
                            placeholder="dd/mm/yyyy"
                            readOnly
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label mb-1" htmlFor="age">
                            Age
                          </label>
                          <input
                            type="text"
                            id="age"
                            name="age"
                            value={selectedPatient.age || ""}
                            className="form-control"
                            placeholder="Enter Age"
                            readOnly
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-md-2 text-center d-flex justify-content-center align-items-center">
                      <img
                        src={placeholderImage || "/placeholder.svg"}
                        alt="Profile photo"
                        className="img-fluid rounded border shadow-sm"
                        style={{
                          height: "90px",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  </div>
                </div>


                {/* Vital Detail Section */}
                <div className="card mb-3">
                  <div
                    className="card-header   border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("vitalDetail")}
                  >
                    <h6 className="mb-0 fw-bold">Vital and Clinical History</h6>
                    <span>{expandedSections.vitalDetail ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}</span>
                  </div>
                  {expandedSections.vitalDetail && (
                    <div className="card-body">
                      <h4 className="fw-bold mb-3">Vital Detail</h4>
                      <div className="row g-3 vitalDetails">
                        <div className="col-md-2 d-flex position-relative">
                          <label className="form-label">Height</label>
                          <input
                            type="number"
                            className="form-control"
                            min={0}
                            placeholder="Height"
                            name="height"
                            value={formData.height}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">cm</span>
                        </div>

                        <div className="col-md-2 d-flex position-relative">
                          <label className="form-label">Weight</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="Weight"
                            name="weight"
                            value={formData.weight}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">kg</span>
                        </div>

                        <div className="col-md-3 d-flex position-relative">
                          <label className="form-label">Temperature</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="Temperature"
                            name="temperature"
                            value={formData.temperature}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">°F</span>
                        </div>

                        <div className="col-md-5 d-flex align-items-center gap-2 position-relative">
                          <label className="form-label">BP</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="Systolic"
                            name="systolicBP"
                            value={formData.systolicBP}
                            onChange={handleChange}
                          />
                          <span className="input-group-text-">/</span>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="Diastolic"
                            name="diastolicBP"
                            value={formData.diastolicBP}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">mmHg</span>
                        </div>

                        <div className="col-md-3 d-flex position-relative">
                          <label className="form-label">Pulse</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="Pulse"
                            name="pulse"
                            value={formData.pulse}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">/min</span>
                        </div>

                        <div className="col-md-3 d-flex position-relative">
                          <label className="form-label">BMI</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="BMI"
                            name="bmi"
                            value={formData.bmi}
                            onChange={handleChange}
                            readOnly
                          />
                          <span className="input-group-text">kg/m²</span>
                        </div>

                        <div className="col-md-3 d-flex position-relative">
                          <label className="form-label">RR</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="RR"
                            name="rr"
                            value={formData.rr}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">/min</span>
                        </div>

                        <div className="col-md-3 d-flex position-relative">
                          <label className="form-label">SpO2</label>
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            placeholder="SpO2"
                            name="spo2"
                            value={formData.spo2}
                            onChange={handleChange}
                          />
                          <span className="input-group-text">%</span>
                        </div>
                      </div>

                      <div className="row mt-3 mb-3">
                        <div className="col-12">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              name="mlcCase"
                              checked={formData.mlcCase}
                              onChange={handleChange}
                            />
                            <label className="form-check-label">
                              Mark as MLC Case
                            </label>
                          </div>
                        </div>
                      </div>

                      <hr />
                      {/* Patient History Section */}
                      <div className="mb-4">
                        <h4 className="fw-bold mb-3">Patient History</h4>
                        <div className="patientHistoryBtn">
                          {[
                            {
                              id: "previous-visits",
                              label: "Previous Visits",
                              icon: "icofont-ui-calendar",
                            },
                            {
                              id: "previous-vitals",
                              label: "Previous Vitals",
                              icon: "icofont-heart-beat",
                            },
                            {
                              id: "previous-lab",
                              label: "Previous Lab Investigation",
                              icon: "icofont-laboratory",
                            },
                            {
                              id: "previous-radiology",
                              label: "Previous Radiology Investigation",
                              icon: "icofont-sound-wave",
                            },
                            {
                              id: "previous-psychiatrist",
                              label: "Psychiatrist Assessment",
                              icon: "icofont-brain-alt",
                            },
                          ].map((btn) => (
                            <button
                              key={btn.id}
                              className={`${selectedHistoryType === btn.id ? "active" : ""}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (btn.id === "previous-visits") {
                                  console.log(
                                    "Opening Previous Visits Modal",
                                  );
                                  setClinicalPopupType("visits");
                                  setShowPopup(true);
                                } else if (btn.id === "previous-vitals") {
                                  console.log(
                                    "Opening Previous Vitals Modal",
                                  );
                                  setClinicalPopupType("vitals");
                                  setShowPopup(true);
                                } else if (btn.id === "previous-lab") {
                                  setClinicalPopupType("lab-investigations");
                                  setShowPopup(true);
                                  handleHistoryTypeClick(btn.id);
                                  if (selectedPatient) {
                                    const hospitalId =
                                      selectedPatient.hospitalId ||
                                      sessionStorage.getItem("hospitalId") ||
                                      localStorage.getItem("hospitalId");
                                    fetchLabInvestigationsHistory(
                                      selectedPatient.patientId,
                                      hospitalId,
                                      0,
                                      labInvestigationsPageSize,
                                    );
                                  }
                                } else if (btn.id === "previous-radiology") {
                                  setClinicalPopupType("radiology-history");
                                  setShowPopup(true);
                                  handleHistoryTypeClick(btn.id);
                                  if (selectedPatient) {
                                    fetchRadiologyHistory(
                                      selectedPatient.patientId,
                                      0,
                                      radiologyHistoryPageSize,
                                    );
                                  }
                                } else if (
                                  btn.id === "previous-psychiatrist"
                                ) {
                                  handleOpenPsychiatristHistory();
                                } else if (btn.id === "psychiatrist") {
                                  setClinicalPopupType("psychiatrist");
                                  setShowPopup(true);
                                  handleHistoryTypeClick(btn.id);
                                } else {
                                  handleHistoryTypeClick(btn.id);
                                }
                              }}
                            >
                              <i class={btn.icon}></i>
                              <span>{btn.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <hr />


                      {/* Clinical History Section */}
                      <div className="">
                        <h4 className="fw-bold mb-3">Clinical History</h4>

                        <div className="row">
                          {/* Chief Complaints */}
                          <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Chief Complaints</label>
                            <textarea
                              className="form-control"
                              rows={6}
                              name="patientSymptoms"
                              value={formData.patientSymptoms}
                              onChange={handleChange}
                              placeholder="Enter chief complaints"
                              style={{ height: "60px" }}
                            ></textarea>
                          </div>

                          {/* Present History of Illness */}
                          <div className="col-md-6 mb-3">
                            <div className="showPopupBtn">
                              <label className="form-label fw-bold m-0">
                                Present History of Illness
                              </label>
                              <button
                                className="btn-view"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openPopup("family");
                                }}
                              >
                                <i class="icofont-plus"></i>
                              </button>
                            </div>
                            <textarea
                              className="form-control"
                              rows={6}
                              name="presentHistory"
                              value={formData.presentHistory}
                              onChange={handleChange}
                              placeholder="Enter Present History of Illness"
                              style={{ height: "60px" }}
                            ></textarea>
                          </div>

                          {/* Past Medical History */}
                          <div className="col-md-6 mb-3">
                            <div className="showPopupBtn">
                              <label className="form-label fw-bold m-0">
                                Past Medical History
                              </label>
                              <button
                                className="btn-view"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openPopup("past");
                                }}
                              >
                                <i class="icofont-plus"></i>
                              </button>
                            </div>
                            <textarea
                              className="form-control"
                              rows={6}
                              name="pastMedicalHistory"
                              value={formData.pastMedicalHistory}
                              onChange={handleChange}
                              placeholder="Enter Past Medical History"
                              style={{ height: "60px" }}
                            ></textarea>
                          </div>

                          {/* Clinical Reports / Old Reports */}
                          <div className="col-md-6 mb-3">
                            <label className="form-label fw-bold">Clinical Notes / Old Reports</label>
                            <textarea
                              className="form-control"
                              rows={6}
                              name="clinicalExamination"
                              value={formData.clinicalExamination}
                              onChange={handleChange}
                              placeholder="Enter clinical notes / old reports"
                              style={{ height: "60px" }}
                            ></textarea>
                          </div>

                          {/* Allergy History */}
                          <div className="col-md-6 mb-2">
                            <label className="form-label fw-bold">Allergy History</label>
                            <textarea
                              className="form-control"
                              rows={3}
                              name="allergyHistory"
                              value={formData.allergyHistory}
                              onChange={handleChange}
                              placeholder="No known allergies / Known allergies / Unknown"
                              style={{ height: "60px" }}
                            ></textarea>
                          </div>
                        </div>

                        <hr />

                        {/* Diagnosis Section */}
                        <div className="mb-3 p-3-">
                          <div className="row mb-3">
                            <div className="col-md-6 mb-3-">
                              <label className="form-label fw-bold">Working Diagnosis</label>
                              <input
                                type="text"
                                className={`form-control ${errors.workingDiagnosis || errors.diagnosis
                                  ? "is-invalid"
                                  : ""
                                  }`}
                                value={workingDiagnosis}
                                onChange={(e) => {
                                  setWorkingDiagnosis(e.target.value);
                                  if (
                                    errors.workingDiagnosis ||
                                    errors.diagnosis
                                  ) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      workingDiagnosis: "",
                                      diagnosis: "",
                                    }));
                                  }
                                }}
                                placeholder="Enter working diagnosis"
                                maxLength={40}
                              />
                            </div>

                            {(errors.workingDiagnosis ||
                              errors.diagnosis) && (
                                <div className="invalid-feedback d-block">
                                  {errors.workingDiagnosis ||
                                    errors.diagnosis}
                                </div>
                              )}
                          </div>

                          <div
                            className="table-responsive"
                            style={{ overflow: "visible" }}
                          >
                            <table className="table table-bordered">
                              <thead>
                                <tr>
                                  <th className="col-md-6">ICD Diagnosis</th>
                                  <th className="col-md-2 text-center">
                                    Communicable
                                  </th>
                                  <th className="col-md-2 text-center">
                                    Infectious
                                  </th>
                                  <th className="col-md-1 text-center">
                                    Action
                                  </th>
                                </tr>
                              </thead>

                              <tbody>
                                {diagnosisItems.map((item, index) => (
                                  <tr key={index}>
                                    <td>
                                      <div
                                        className="position-relative"
                                        style={{ width: "100%", zIndex: 20 }}
                                        ref={dropdownRef}
                                      >
                                        <input
                                          type="text"
                                          className={`form-control ${errors.diagnosis ? "is-invalid" : ""}`}
                                          placeholder="Search ICD..."
                                          value={
                                            diagnosisItems[index]
                                              .icdDiagnosis ||
                                            search[index] ||
                                            ""
                                          }
                                          onChange={(e) =>
                                            handleIcdSearch(
                                              e.target.value,
                                              index,
                                            )
                                          }
                                          onClick={() => {
                                            loadFirstPage(index);
                                            setOpenDropdown(index);
                                          }}
                                          onBlur={() => {
                                            setTimeout(() => {
                                              setOpenDropdown(null);
                                            }, 200);
                                          }}
                                        />

                                        {openDropdown === index && (
                                          <div
                                            className="border rounded mt-1 bg-white position-absolute w-100"
                                            style={{
                                              maxHeight: "220px",
                                              zIndex: 9999,
                                              overflowY: "auto",
                                            }}
                                            onScroll={(e) => {
                                              if (
                                                e.target.scrollHeight -
                                                e.target.scrollTop ===
                                                e.target.clientHeight
                                              ) {
                                                loadMore();
                                              }
                                            }}
                                          >
                                            {icdDropdown.length > 0 ? (
                                              icdDropdown.map((icd) => (
                                                <div
                                                  key={icd.icdId}
                                                  className="p-2 cursor-pointer hover: "
                                                  onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    updateICD(icd, index);
                                                    setOpenDropdown(null);
                                                  }}
                                                >
                                                  {icd.icdCode} -{" "}
                                                  {icd.icdName}
                                                </div>
                                              ))
                                            ) : (
                                              <div className="p-2 text-muted">
                                                No results found
                                              </div>
                                            )}

                                            {!lastPage && (
                                              <div className="text-center p-2 text-primary small">
                                                Loading...
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </td>

                                    <td className="text-center">
                                      <input
                                        type="checkbox"
                                        className="form-check-input border-black"
                                        checked={item.communicableDisease}
                                        onChange={(e) =>
                                          handleDiagnosisChange(
                                            index,
                                            "communicableDisease",
                                            e.target.checked,
                                          )
                                        }
                                      />
                                    </td>

                                    <td className="text-center">
                                      <input
                                        type="checkbox"
                                        className="form-check-input border-black"
                                        checked={item.infectiousDisease}
                                        onChange={(e) =>
                                          handleDiagnosisChange(
                                            index,
                                            "infectiousDisease",
                                            e.target.checked,
                                          )
                                        }
                                      />
                                    </td>

                                    <td className="text-center">
                                      <div className="btnCenter">
                                        <button className="btn btn-primary btnAdd" title="Add" onClick={handleAddDiagnosisItem}><i class="icofont-plus"></i></button>
                                        <button className="btn btn-outline-danger btnDel" title="Delete"
                                          onClick={() =>
                                            handleRemoveDiagnosisItem(index)
                                          }
                                          disabled={
                                            diagnosisItems.length === 1 &&
                                            !diagnosisItems[0].icdDiagId &&
                                            !diagnosisItems[0].icdDiagnosis &&
                                            !diagnosisItems[0]
                                              .communicableDisease &&
                                            !diagnosisItems[0]
                                              .infectiousDisease
                                          }
                                        ><i class="icofont-trash"></i></button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Pregnancy Details */}
                        {selectedPatient?.gender?.toLowerCase() ===
                          "female" && (
                            <div className="">
                              <div className="d-flex align-items-center gap-3">
                                <h4 className="fw-bold mb-0">Pregnancy Details</h4>
                                <div className="form-check mb-0">
                                  <label className="form-check-label">
                                    <input
                                      className="form-check-input"
                                      type="checkbox"
                                      name="pregnant"
                                      checked={isPregnant}
                                      onChange={(e) => setIsPregnant(e.target.checked)}
                                    />
                                    <sapn>Pregnant</sapn>
                                  </label>
                                </div>
                              </div>

                              {isPregnant && <div className="mt-2">
                                <PregnancySection
                                  ref={pregnancyRef}
                                  patientId={selectedPatient?.patientId}
                                  visitId={selectedPatient?.visitId}
                                  opdPatientDetailsId={
                                    vitalsAvailable
                                      ? opdVitalsData?.opdPatientDetailsId
                                      : null
                                  }
                                />
                              </div>
                              }

                            </div>
                          )}

                        {/* Psychiatrist Assessment display */}
                        {psychiatristAssessment?.rows?.length > 0 && (
                          <div className="mb-3 border rounded p-3 bg-light">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <label className="form-label fw-bold m-0">
                                Psychiatric Assessment
                              </label>
                              <button
                                className="btn btn-sm btn-outline-primary p-1 px-2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setClinicalPopupType("psychiatrist");
                                  setShowPopup(true);
                                  handleHistoryTypeClick("psychiatrist");
                                }}
                              >
                                Edit
                              </button>
                            </div>

                            <div className="small text-muted mb-2">
                              Saved assessment data will be submitted with the
                              patient record.
                            </div>

                            {psychiatristAssessment.rows.map((row) => (
                              <div
                                key={`${row.headingId}-${row.headingCode}`}
                                className="mb-3"
                              >
                                <div className="fw-bold">
                                  {row.headingName ||
                                    `Category ${row.headingId}`}
                                  {row.headingCode
                                    ? ` (${row.headingCode})`
                                    : ""}
                                </div>
                                <ul className="mb-0 ps-3">
                                  {row.questions.map((qa) => (
                                    <li
                                      key={`${row.headingId}-${qa.questionId}`}
                                    >
                                      <strong>
                                        {qa.questionText ||
                                          `Question ${qa.questionId}`}
                                      </strong>
                                      :{" "}
                                      {qa.answerValue ||
                                        `Option ${qa.answerOptionId}`}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        )}

                      </div>

                    </div>
                  )}
                </div>


                <MasFamilyModel
                  show={showModelPopup}
                  popupType={popupType}
                  onClose={handleModelClose}
                  onSelect={handleSelect}
                  onOk={handleOk}
                  selectedItems={selectedItems}
                />


                {/* Vision Examination Section */}
                {shouldShowVisionExamination && (
                  <div className="card mb-3">
                    <div
                      className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleSection("visionExamination")}
                    >
                      <h6 className="mb-0 fw-bold">Ophthal Examination</h6>
                      <span>{expandedSections.visionExamination ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}</span>
                    </div>

                    <div
                      className="card-body"
                      style={{
                        display: expandedSections.visionExamination
                          ? "block"
                          : "none",
                      }}
                    >
                      <OpdVision
                        ref={visionRef}
                        key={`vision-${selectedPatient?.visitId}`}
                        patientId={selectedPatient?.patientId}
                        visitId={selectedPatient?.visitId}
                        hideHeader={true}
                        hideButtons={true}
                      />
                    </div>
                  </div>
                )}

                {/* OBG Details Section */}
                {isObgynDepartment && (
                  <div className="card mb-3">
                    <div
                      className="card-header py-3 border-bottom-1 d-flex justify-content-between align-items-center"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleSection("obgDetails")}
                    >
                      <h6 className="mb-0 fw-bold">OBG Details</h6>
                      <span style={{ fontSize: "18px" }}>
                        {expandedSections.obgDetails ? "−" : "+"}
                      </span>
                    </div>
                    <div
                      className="card-body p-0"
                      style={{
                        display: expandedSections.obgDetails ? "block" : "none",
                      }}
                    >
                      <OBGDetails
                        ref={obgDetailsRef}
                        key={`obg-${selectedPatient?.visitId}`}
                        patientId={selectedPatient?.patientId}
                        visitId={selectedPatient?.visitId}
                        hideHeader={true}
                        hideButtons={true}
                      />
                    </div>
                  </div>
                )}

                {/* Ear Examination Section */}
                {isEntDepartment && (
                  <div className="card mb-3">
                    <div
                      className="card-header py-3 border-bottom-1 d-flex justify-content-between align-items-center"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleSection("earExamination")}
                    >
                      <h6 className="mb-0 fw-bold">ENT</h6>
                      <span style={{ fontSize: "18px" }}>
                        {expandedSections.earExamination ? "−" : "+"}
                      </span>
                    </div>
                    {expandedSections.earExamination && (
                      <div className="card-body">
                        <EarExamination
                          ref={earExaminationRef}
                          patientId={selectedPatient?.patientId}
                          visitId={selectedPatient?.visitId}
                          hideHeader={true}
                          hideButtons={true}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Dental Section */}
                {shouldShowDentalExamination && (
                  <div className="card mb-3">
                    <div
                      className="card-header py-3 border-bottom-1 d-flex justify-content-between align-items-center"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleSection("dentalExamination")}
                    >
                      <h6 className="mb-0 fw-bold">Dental</h6>
                      <span style={{ fontSize: "18px" }}>
                        {expandedSections.dentalExamination ? "−" : "+"}
                      </span>
                    </div>
                    {expandedSections.dentalExamination && (
                      <div className="card-body">
                        <Dental
                          ref={dentalRef}
                          patientId={selectedPatient?.patientId}
                          visitId={selectedPatient?.visitId}
                          patientAge={selectedPatient?.age}
                          patientDob={selectedPatient?.dob}
                          hideHeader={true}
                          hideButtons={true}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Investigation Section */}
                <div className="card mb-3" style={{ overflow: "visible" }}>
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("investigation")}
                  >
                    <h6 className="mb-0 fw-bold">Investigation</h6>
                    <span>
                      {expandedSections.investigation ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>
                  {expandedSections.investigation && (
                    <div className="card-body" style={{ overflow: "visible" }}>
                      {selectedTemplateIds.size > 0 && (
                        <div className="row mb-3">
                          <div className="col-12">
                            <div className="card">
                              <div className="card-header py-2  ">
                                <div className="d-flex justify-content-between align-items-center">
                                  <h6 className="mb-0 fw-bold">
                                    Selected Templates
                                  </h6>
                                  <button
                                    className="btn btn-sm btn-outline-dark"
                                    onClick={handleClearAllTemplates}
                                  >
                                    Clear All Templates
                                  </button>
                                </div>
                              </div>
                              <div className="card-body">
                                <div className="d-flex flex-wrap gap-2">
                                  {Array.from(selectedTemplateIds).map(
                                    (templateId) => {
                                      const template =
                                        investigationTemplates.find(
                                          (t) => t.templateId == templateId,
                                        );
                                      return template ? (
                                        <span
                                          key={templateId}
                                          className="badge bg-primary d-flex align-items-center gap-1"
                                        >
                                          {template.opdTemplateName}
                                          <button
                                            type="button"
                                            className="btn-close btn-close-white"
                                            style={{ fontSize: "0.7rem" }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleRemoveTemplateItems(
                                                templateId,
                                              );
                                            }}
                                            aria-label="Remove template"
                                          ></button>
                                        </span>
                                      ) : null;
                                    },
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="row mb-3 align-items-center">
                        <div className="col-md-1">
                          <label className="form-label fw-bold">Template</label>
                        </div>
                        <div className="col-md-3">
                          <select
                            className="form-select"
                            value={selectedInvestigationTemplate}
                            onChange={(e) => {
                              const selectedId = e.target.value;
                              if (selectedId === "Select..") return;

                              const template = investigationTemplates.find(
                                (t) => t.templateId == selectedId,
                              );
                              if (template) {
                                handleInvestigationTemplateSelect(template);
                              } else {
                                setSelectedInvestigationTemplate("Select..");
                              }
                            }}
                            disabled={investigationTemplateLoading}
                          >
                            <option value="Select..">Select..</option>
                            {investigationTemplates.map((template) => (
                              <option
                                key={template.templateId}
                                value={template.templateId}
                                disabled={selectedTemplateIds.has(
                                  template.templateId,
                                )}
                              >
                                {template.opdTemplateName} (
                                {template.opdTemplateCode})
                                {selectedTemplateIds.has(template.templateId)
                                  ? " (Already Selected)"
                                  : ""}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-md-6">
                          <button
                            className="btn btn-primary me-2"
                            onClick={() =>
                              handleOpenInvestigationModal("create")
                            }
                          >
                            Create Template
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleOpenInvestigationModal("edit")}
                          >
                            Update Template
                          </button>
                        </div>
                      </div>

                      <div className="row mb-3">
                        <div className="col-12">
                          <div className="d-flex gap-4 flex-wrap">
                            {investigationTypes.length > 0 ? (
                              investigationTypes.map((type) => (
                                <div key={type.id} className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="investigationType"
                                    id={`inv-type-${type.id}`}
                                    value={type.id}
                                    checked={investigationType === type.id}
                                    onChange={() => {
                                      setInvestigationType(type.id);

                                      if (type.name === "Laboratory") {
                                        setLabFlag(FLAG.FLAG_Y);
                                        setRadioFlag(FLAG.FLAG_N);
                                      } else if (type.name === "Radiology") {
                                        setRadioFlag(FLAG.FLAG_Y);
                                        setLabFlag(FLAG.FLAG_N);
                                      } else {
                                        setLabFlag(FLAG.FLAG_N);
                                        setRadioFlag(FLAG.FLAG_N);
                                      }
                                    }}
                                  />

                                  <label
                                    className="form-check-label"
                                    htmlFor={`inv-type-${type.id}`}
                                  >
                                    {type.name}
                                  </label>
                                </div>
                              ))
                            ) : (
                              <div className="text-muted small">
                                Loading investigation types...
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        className="table-responsive"
                        style={{ overflow: "visible" }}
                      >
                        <table className="table table-bordered">
                          <thead style={{ backgroundColor: "#b0c4de" }}>
                            <tr>
                              <th style={{ width: "55%" }}>Investigation</th>
                              <th style={{ width: "15%" }}>Date</th>
                              <th className="text-center" style={{ width: "15%" }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {investigationItems.map((item, index) => (
                              <tr key={index}>
                                <td>
                                  <div
                                    className="position-relative w-100"
                                    ref={(el) => {
                                      dropdownInvestigationRefs.current[index] =
                                        el;
                                    }}
                                  >
                                    <input
                                      type="text"
                                      className="form-control"
                                      placeholder="Search Investigation..."
                                      value={
                                        investigationItems[index]
                                          .displayValue || ""
                                      }
                                      onChange={(e) =>
                                        handleInvestigationSearch(
                                          e.target.value,
                                          index,
                                        )
                                      }
                                      onClick={() => {
                                        loadFirstInvestigationPage(index);
                                        setOpenInvestigationDropdown(index);
                                      }}
                                      onBlur={() => {
                                        setTimeout(
                                          () =>
                                            setOpenInvestigationDropdown(null),
                                          200,
                                        );
                                      }}
                                    />

                                    {openInvestigationDropdown === index && (
                                      <div
                                        className="border rounded mt-1 bg-white position-absolute w-100"
                                        style={{
                                          maxHeight: "220px",
                                          zIndex: 9999,
                                          overflowY: "auto",
                                        }}
                                        onScroll={(e) => {
                                          if (
                                            e.target.scrollHeight -
                                            e.target.scrollTop ===
                                            e.target.clientHeight
                                          ) {
                                            loadMoreInvestigations();
                                          }
                                        }}
                                      >
                                        {investigationDropdown.length > 0 ? (
                                          investigationDropdown.map((inv) => (
                                            <div
                                              key={inv.investigationId}
                                              className="p-2 cursor-pointer hover:bg-light"
                                              onMouseDown={(e) => {
                                                e.preventDefault();
                                                updateInvestigation(inv, index);
                                              }}
                                            >
                                              <strong>
                                                {inv.investigationName}
                                              </strong>
                                              <div className="text-muted small">
                                                {inv.mainChargeCodeName} •{" "}
                                                {inv.subChargeCodeName}
                                              </div>
                                            </div>
                                          ))
                                        ) : (
                                          <div className="p-2 text-muted">
                                            No results found
                                          </div>
                                        )}

                                        {!investigationLastPage && (
                                          <div className="text-center p-2 text-primary small">
                                            Loading...
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>

                                <td>
                                  <input
                                    type="date"
                                    className="form-control"
                                    min={getToday()}
                                    value={item.date}
                                    onChange={(e) =>
                                      handleInvestigationItemChange(
                                        index,
                                        "date",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </td>
                                <td className="text-center">
                                  <div className="btnCenter">
                                    <button className="btn btn-primary btnAdd" title="Add" onClick={handleAddInvestigationItem}><i class="icofont-plus"></i></button>
                                    <button className="btn btn-outline-danger btnDel" title="Delete"
                                      onClick={() =>
                                        handleRemoveInvestigationItem(index)
                                      }
                                      disabled={
                                        investigationItems.length === 1 &&
                                        !investigationItems[0].name &&
                                        (!investigationItems[0].templateIds ||
                                          investigationItems[0].templateIds
                                            .length === 0)
                                      }
                                    ><i class="icofont-trash"></i></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Treatment Section */}
                <div className="card mb-3" style={{ overflow: "visible" }}>
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("treatment")}
                  >
                    <h6 className="mb-0 fw-bold">Treatment</h6>
                    <span>
                      {expandedSections.treatment ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>

                  {expandedSections.treatment && (
                    <div className="card-body" style={{ overflow: "visible" }}>
                      {selectedTreatmentTemplateIds.size > 0 && (
                        <div className="row mb-3">
                          <div className="col-12">
                            <div className="card">
                              <div className="card-header py-2  ">
                                <div className="d-flex justify-content-between align-items-center">
                                  <h6 className="mb-0 fw-bold">
                                    Selected Templates
                                  </h6>

                                  <button
                                    className="btn btn-sm btn-outline-dark"
                                    onClick={handleClearAllTreatmentTemplates}
                                  >
                                    Clear All Templates
                                  </button>
                                </div>
                              </div>

                              <div className="card-body">
                                <div className="d-flex flex-wrap gap-2">
                                  {Array.from(selectedTreatmentTemplateIds).map(
                                    (templateId) => {
                                      const template = opdTemplateData.find(
                                        (t) => t.templateId == templateId,
                                      );
                                      return template ? (
                                        <span
                                          key={templateId}
                                          className="badge bg-primary d-flex align-items-center gap-1"
                                        >
                                          {template.opdTemplateName}
                                          <button
                                            type="button"
                                            className="btn-close btn-close-white"
                                            style={{ fontSize: "0.7rem" }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleRemoveTreatmentTemplateItems(
                                                templateId,
                                              );
                                            }}
                                            aria-label="Remove template"
                                          ></button>
                                        </span>
                                      ) : null;
                                    },
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="row mb-3 align-items-center">
                        <div className="col-md-2">
                          <label className="form-label fw-bold mb-0">Template</label>
                        </div>

                        <div className="col-md-4">
                          <select
                            className="form-select"
                            value={selectedTreatmentTemplateId}
                            disabled={treatmentTemplateLoading}
                            onChange={(e) =>
                              handleTreatmentTemplateSelect(e.target.value)
                            }
                          >
                            <option value="Select..">Select..</option>

                            {opdTemplateData.map((item) => (
                              <option
                                key={item.templateId}
                                value={item.templateId}
                                disabled={selectedTreatmentTemplateIds.has(
                                  item.templateId,
                                )}
                              >
                                {item.opdTemplateName}
                                {selectedTreatmentTemplateIds.has(
                                  item.templateId,
                                )
                                  ? " (Already Added)"
                                  : ""}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-6">
                          <button
                            className="btn btn-primary me-2"
                            onClick={() => handleOpenTreatmentModal("create")}
                          >
                            Create Template
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleOpenTreatmentModal("edit")}
                          >
                            Update Template
                          </button>
                          <button
                            className="btn btn-primary ms-2"
                            onClick={handleOpenCurrentMedicationModal}
                          >
                            Current Medication
                          </button>
                        </div>
                      </div>

                      {treatmentTemplateLoading && (
                        <div className="d-flex align-items-center gap-2 mb-3 text-primary">
                          <div
                            className="spinner-border spinner-border-sm"
                            role="status"
                            aria-hidden="true"
                          />
                          <span>Loading template details...</span>
                        </div>
                      )}

                      <div
                        className="table-responsive"
                        ref={tableContainerRef}
                        style={{ overflow: "visible" }}
                      >
                        <table className="table table-bordered">
                          <thead style={{ backgroundColor: "#b0c4de" }}>
                            <tr>
                              <th style={{ width: "350px" }}>Drug Name</th>
                              <th
                                style={{ width: "90px" }}
                                className="text-center"
                              >
                                Dosage Unit
                              </th>
                              <th
                                style={{ width: "70px" }}
                                className="text-center"
                              >
                                Dosage
                              </th>
                              <th
                                style={{ width: "120px" }}
                                className="text-center"
                              >
                                Frequency
                              </th>
                              <th
                                style={{ width: "70px" }}
                                className="text-center"
                              >
                                Days
                              </th>
                              <th
                                style={{ width: "70px" }}
                                className="text-center"
                              >
                                Total
                              </th>
                              <th
                                style={{ width: "130px" }}
                                className="text-center"
                              >
                                Instruction
                              </th>
                              <th
                                style={{ width: "100px" }}
                                className="text-center"
                              >
                                Stock
                              </th>
                              <th
                                style={{ width: "120px" }}
                                className="text-center"
                              >
                                Action
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {treatmentItems.map((row, index) => {
                              const stockQuantity = Number(
                                row.requestedDeptStocks ?? row.stock ?? 0,
                              );
                              const isOutOfStock =
                                row.drugId && stockQuantity === 0;

                              return (
                                <tr
                                  key={index}
                                  className={isOutOfStock ? "table-danger" : ""}
                                >
                                  <td>
                                    <div
                                      className="position-relative"
                                      style={{ width: "100%", zIndex: 20 }}
                                      ref={drugDropdownRef}
                                    >
                                      <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search Drug..."
                                        value={
                                          treatmentItems[index].drugName ||
                                          drugSearch[index] ||
                                          ""
                                        }
                                        onChange={(e) =>
                                          handleDrugSearch(
                                            e.target.value,
                                            index,
                                          )
                                        }
                                        onClick={() => {
                                          loadFirstDrugPage(index);
                                          setActiveDrugDropdown(index);
                                        }}
                                        onBlur={() => {
                                          setTimeout(() => {
                                            setActiveDrugDropdown(null);
                                          }, 200);
                                        }}
                                        autoComplete="off"
                                      />

                                      {activeDrugDropdown === index && (
                                        <div
                                          className="border rounded mt-1 bg-white position-absolute w-100"
                                          style={{
                                            maxHeight: "220px",
                                            zIndex: 9999,
                                            overflowY: "auto",
                                          }}
                                          onScroll={(e) => {
                                            if (
                                              e.target.scrollHeight -
                                              e.target.scrollTop ===
                                              e.target.clientHeight
                                            ) {
                                              loadMoreDrugs();
                                            }
                                          }}
                                        >
                                          {drugDropdown.length > 0 ? (
                                            drugDropdown.map((drug) => (
                                              <div
                                                key={drug.itemId}
                                                className="p-2 cursor-pointer"
                                                onMouseDown={(e) =>
                                                  e.preventDefault()
                                                }
                                                onClick={() => {
                                                  updateDrug(drug, index);
                                                  setActiveDrugDropdown(null);
                                                }}
                                              >
                                                <strong>
                                                  {drug.nomenclature}
                                                </strong>{" "}
                                                — {drug.pvmsNo}
                                              </div>
                                            ))
                                          ) : (
                                            <div className="p-2 text-muted">
                                              No results found
                                            </div>
                                          )}
                                          {!drugLastPage && (
                                            <div className="text-center p-2 small text-primary">
                                              Loading...
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                  <td style={{ width: "90px" }}>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={row.dosageUnit || row.dispUnit}
                                      onChange={(e) =>
                                        handleTreatmentChange(
                                          index,
                                          "dispUnit",
                                          e.target.value,
                                        )
                                      }
                                      readOnly
                                    />
                                  </td>

                                  <td style={{ width: "70px" }}>
                                    <input
                                      type="number"
                                      className={`form-control ${errors.treatment && (row.drugName || row.drugId) && !hasValue(row.dosage) ? "is-invalid" : ""}`}
                                      value={row.dosage}
                                      onChange={(e) =>
                                        handleTreatmentChange(
                                          index,
                                          "dosage",
                                          e.target.value,
                                        )
                                      }
                                      min={0}
                                    />
                                  </td>

                                  <td style={{ width: "120px" }}>
                                    <select
                                      className={`form-select ${errors.treatment && (row.drugName || row.drugId) && !hasValue(row.frequency) ? "is-invalid" : ""}`}
                                      value={row.frequency || ""}
                                      onChange={(e) =>
                                        handleTreatmentChange(
                                          index,
                                          "frequency",
                                          e.target.value,
                                        )
                                      }
                                    >
                                      <option value="">Select..</option>
                                      {allFrequencies.map((f) => (
                                        <option
                                          key={f.frequencyId}
                                          value={f.frequencyName}
                                        >
                                          {f.frequencyName}
                                        </option>
                                      ))}
                                    </select>
                                  </td>

                                  <td style={{ width: "70px" }}>
                                    <input
                                      type="number"
                                      className={`form-control ${errors.treatment && (row.drugName || row.drugId) && !hasValue(row.days) ? "is-invalid" : ""}`}
                                      value={row.days}
                                      onChange={(e) =>
                                        handleTreatmentChange(
                                          index,
                                          "days",
                                          e.target.value,
                                        )
                                      }
                                      min={0}
                                    />
                                  </td>

                                  <td style={{ width: "70px" }}>
                                    <input
                                      type="number"
                                      className="form-control"
                                      value={row.total}
                                      readOnly
                                    />
                                  </td>

                                  <td style={{ width: "140px" }}>
                                    <select
                                      className={`form-select ${errors.treatment && (row.drugName || row.drugId) && !hasValue(row.instruction) ? "is-invalid" : ""}`}
                                      value={row.instruction}
                                      onChange={(e) =>
                                        handleTreatmentChange(
                                          index,
                                          "instruction",
                                          e.target.value,
                                        )
                                      }
                                    >
                                      <option value="">Select...</option>
                                      <option value="After Meal">
                                        After Meal
                                      </option>
                                      <option value="Before Meal">
                                        Before Meal
                                      </option>
                                      <option value="With Food">
                                        With Food
                                      </option>
                                      <option value="both">both</option>
                                    </select>
                                  </td>

                                  <td style={{ width: "100px" }}>
                                    <input
                                      type="number"
                                      className="form-control"
                                      value={row.stock || 0}
                                      readOnly
                                    />
                                  </td>

                                  <td className="text-center">
                                    <div className="btnCenter">
                                      <button className="btn btn-primary btnAdd" title="Add" onClick={handleAddTreatmentItem}><i class="icofont-plus"></i></button>
                                      <button className="btn btn-outline-danger btnDel" title="Delete"
                                        onClick={() =>
                                          handleRemoveTreatmentItem(index)
                                        }
                                        disabled={
                                          treatmentItems.length === 1 &&
                                          !treatmentItems[0].drugName &&
                                          !treatmentItems[0].dispUnit &&
                                          !treatmentItems[0].dosage &&
                                          !treatmentItems[0].frequency &&
                                          !treatmentItems[0].days &&
                                          !treatmentItems[0].total &&
                                          !treatmentItems[0].instruction &&
                                          treatmentItems[0].stock === "0" &&
                                          !treatmentItems[0].treatmentId
                                        }
                                      ><i class="icofont-trash"></i></button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      {errors.treatment && (
                        <div className="text-danger small mt-1">
                          {errors.treatment}
                        </div>
                      )}

                      {/* <div className="card mt-3">
                        <h6 className="mb-0 fw-bold p-3">Treatment Advice</h6>

                        <div className="card-body pt-0">
                          <div className="d-flex align-items-center gap-2">
                            <textarea
                              className="form-control me-2"
                              style={{ height: "50px", flex: "1" }}
                              rows={3}
                              value={generalTreatmentAdvice}
                              placeholder="Treatment advice will be populated here"
                              onChange={(e) =>
                                setGeneralTreatmentAdvice(e.target.value)
                              }
                            />

                            <button class="btn-view" onClick={(e) => {
                              e.stopPropagation();
                              openPopup("treatmentAdvice");
                            }}><i class="icofont-plus"></i></button>
                          </div>
                        </div>
                      </div> */}
                    </div>
                  )}
                </div>

                {/* Procedure Care Section */}
                <div className="card mb-3" style={{ overflow: "visible" }}>
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("procedureCare")}
                  >
                    <h6 className="mb-0 fw-bold">Procedure Care</h6>
                    <span>
                      {expandedSections.procedureCare ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>
                  {expandedSections.procedureCare && (
                    <div className="card-body" style={{ overflow: "visible" }}>

                      {/* Procedure / Physiotherapy radio buttons */}
                      <div className="radio-options">
                        <label className="radioLabel">
                          <input
                            type="radio"
                            name="procedureCareType"
                            id="procedure"
                            checked={procedureCareType === "procedure"}
                            onChange={() => setProcedureCareType("procedure")}
                          />
                          <span>Procedure</span>
                        </label>
                        <label className="radioLabel">
                          <input
                            type="radio"
                            name="procedureCareType"
                            id="physiotherapy"
                            checked={procedureCareType === "physiotherapy"}
                            onChange={() =>
                              setProcedureCareType("physiotherapy")
                            }
                          />
                          <span>Physiotherapy</span>
                        </label>
                      </div>



                      {procedureCareType === "procedure" ? (
                        <>
                          <div className="subTitle mt-3">
                            <h4>Procedure Advice</h4>
                          </div>

                          <div className="adviceWrapper">
                            <div className="cardProcedure">
                              <div class="row mb-3">
                                <div class="col-md-4">
                                  <label class="form-label fw-bold">Procedure Name</label>
                                  <select class="form-select ">
                                    <option value="">Wound Dressing</option>
                                    <option value=""></option>
                                  </select>
                                </div>

                                <div class="col-md-2">
                                  <label class="form-label fw-bold">Days</label>
                                  <input type="text" class="form-control" placeholder="" value="5" />
                                </div>

                                <div class="col-md-5">
                                  <label class="form-label fw-bold">Remarks</label>
                                  <textarea class="form-control" rows="6" placeholder="" style={{ height: "50px" }}>Daily dressing, Room 10</textarea>
                                </div>
                                <div class="col-md-1">
                                  <label class="form-label fw-bold text-center">Action</label>
                                  <div className="">
                                    <button className="btn btn-primary btnAdd" title="Add"><i class="icofont-plus"></i></button>
                                    <button className="btn btn-outline-danger btnDel" title="Delete"><i class="icofont-trash"></i></button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: "none" }}
                            className="table-responsive"
                          >
                            <table className="table table-bordered">
                              <thead style={{ backgroundColor: "#b0c4de" }}>
                                <tr>
                                  <th style={{ width: "40%" }}>
                                    Nursing Care Name
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "20%" }}
                                  >
                                    Frequency
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "15%" }}
                                  >
                                    No. of Days
                                  </th>
                                  <th style={{ width: "15%" }}>Remarks</th>
                                  <th
                                    className="text-center"
                                    style={{ width: "5%" }}
                                  >
                                    Add
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "5%" }}
                                  >
                                    Delete
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {procedureCareItems.map((row, index) => (
                                  <tr key={index}>
                                    <td>
                                      <div
                                        className="procedure-wrapper"
                                        ref={(el) =>
                                        (procedureDropdownRef.current[index] =
                                          el)
                                        }
                                        style={{
                                          position: "relative",
                                          width: "100%",
                                        }}
                                      >
                                        <input
                                          type="text"
                                          className={`form-control ${procedureCareErrors[index]?.name ? "is-invalid" : ""}`}
                                          placeholder="Search Procedure..."
                                          value={
                                            procedureCareItems[index].name ||
                                            procedureSearch[index] ||
                                            ""
                                          }
                                          onChange={async (e) => {
                                            const val = e.target.value;
                                            setProcedureSearch((prev) => {
                                              const updated = [...prev];
                                              updated[index] = val;
                                              return updated;
                                            });

                                            const result =
                                              await fetchMasProcedureData(0, val);
                                            setProcedureDropdown(result.list);
                                            setProcedureLastPage(result.last);
                                            setProcedurePage(0);
                                            setOpenProcedureDropdown(index);
                                          }}
                                          onClick={() => {
                                            loadProcedureFirstPage(index);
                                            setOpenProcedureDropdown(index);
                                          }}
                                          onBlur={() => {
                                            setTimeout(() => {
                                              const selected =
                                                procedureCareItems[index];
                                              const text = procedureSearch[index];

                                              if (
                                                (!selected.id ||
                                                  selected.name !== text) &&
                                                text !== ""
                                              ) {
                                                setProcedureSearch((prev) => {
                                                  const updated = [...prev];
                                                  updated[index] = "";
                                                  return updated;
                                                });

                                                setProcedureCareItems((prev) => {
                                                  const updated = [...prev];
                                                  updated[index].id = "";
                                                  updated[index].name = "";
                                                  return updated;
                                                });
                                              }
                                              setOpenProcedureDropdown(null);
                                            }, 150);
                                          }}
                                        />

                                        {openProcedureDropdown === index && (
                                          <div
                                            className="border rounded bg-white position-absolute w-100 shadow-lg"
                                            style={{
                                              maxHeight: "250px",
                                              overflowY: "auto",
                                              zIndex: 999999,
                                              top: "100%",
                                              left: 0,
                                            }}
                                            onScroll={(e) => {
                                              if (
                                                e.target.scrollHeight -
                                                e.target.scrollTop ===
                                                e.target.clientHeight
                                              ) {
                                                loadMoreProcedure();
                                              }
                                            }}
                                          >
                                            {procedureDropdown.length > 0 ? (
                                              procedureDropdown.map((proc) => (
                                                <div
                                                  key={proc.procedureId}
                                                  className="p-2 cursor-pointer hover:bg-light"
                                                  onMouseDown={() => {
                                                    updateProcedure(proc, index);
                                                    setOpenProcedureDropdown(
                                                      null,
                                                    );
                                                  }}
                                                >
                                                  {proc.procedureCode} -{" "}
                                                  {proc.procedureName}
                                                </div>
                                              ))
                                            ) : (
                                              <div className="p-2 text-muted">
                                                No results found
                                              </div>
                                            )}

                                            {!procedureLastPage && (
                                              <div className="text-center p-2 text-primary small">
                                                Loading...
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </td>

                                    <td>
                                      <select
                                        className={`form-select ${procedureCareErrors[index]?.frequency ? "is-invalid" : ""}`}
                                        value={row.frequency || ""}
                                        onChange={(e) =>
                                          handleProcedureCareChange(
                                            index,
                                            "frequency",
                                            e.target.value,
                                          )
                                        }
                                      >
                                        <option value="">Select..</option>
                                        {allFrequencies.map((f) => (
                                          <option
                                            key={f.frequencyId}
                                            value={f.frequencyId}
                                          >
                                            {f.frequencyName}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td>
                                      <input
                                        type="number"
                                        className={`form-control ${procedureCareErrors[index]?.days ? "is-invalid" : ""}`}
                                        value={row.days}
                                        onChange={(e) =>
                                          handleProcedureCareChange(
                                            index,
                                            "days",
                                            e.target.value,
                                          )
                                        }
                                        placeholder="0"
                                        min={0}
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className={`form-control ${procedureCareErrors[index]?.remarks ? "is-invalid" : ""}`}
                                        value={row.remarks}
                                        onChange={(e) =>
                                          handleProcedureCareChange(
                                            index,
                                            "remarks",
                                            e.target.value,
                                          )
                                        }
                                        placeholder="Enter remarks"
                                      />
                                    </td>
                                    <td className="text-center">
                                      <button
                                        className="btn btn-sm btn-success"
                                        onClick={handleAddProcedureCareItem}
                                      >
                                        +
                                      </button>
                                    </td>
                                    <td className="text-center">
                                      <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() =>
                                          handleRemoveProcedureCareItem(index)
                                        }
                                        disabled={
                                          procedureCareItems.length === 1 &&
                                          !procedureCareItems[0].procedureId &&
                                          !procedureCareItems[0].procedureName &&
                                          !procedureCareItems[0].frequencyId &&
                                          procedureCareItems[0].noOfDays ===
                                          "0" &&
                                          !procedureCareItems[0].remarks
                                        }
                                      >
                                        −
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>

                      ) : (

                        <>
                          <div className="subTitle mt-3">
                            <h4>Physiotherapy Advice</h4>
                          </div>

                          <div className="adviceWrapper">
                            <div className="cardProcedure">
                              <div class="row mb-3">
                                <div class="col-md-4">
                                  <label class="form-label fw-bold">Physiotherapy Name</label>
                                  <select class="form-select ">
                                    <option value="">Knee Mobilisation</option>
                                    <option value=""></option>
                                  </select>
                                </div>

                                <div class="col-md-2">
                                  <label class="form-label fw-bold">Days</label>
                                  <input type="text" class="form-control " placeholder="" value="7" />
                                </div>

                                <div class="col-md-5">
                                  <label class="form-label fw-bold">Remarks</label>
                                  <textarea class="form-control" rows="6" placeholder="" style={{ height: "50px" }}>As advised by physiotherapist</textarea>
                                </div>
                                <div class="col-md-1">
                                  <label class="form-label fw-bold text-center">Action</label>
                                  <div className="">
                                    <button className="btn btn-primary btnAdd" title="Add"><i class="icofont-plus"></i></button>
                                    <button className="btn btn-outline-danger btnDel" title="Delete"><i class="icofont-trash"></i></button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>


                          <div className="table-responsive" style={{ display: "none" }}>
                            <table className="table table-bordered">
                              <thead style={{ backgroundColor: "#b0c4de" }}>
                                <tr>
                                  <th style={{ width: "40%" }}>
                                    Nursing Care Name
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "20%" }}
                                  >
                                    Frequency
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "15%" }}
                                  >
                                    No. of Days
                                  </th>
                                  <th style={{ width: "15%" }}>Remarks</th>
                                  <th
                                    className="text-center"
                                    style={{ width: "5%" }}
                                  >
                                    Add
                                  </th>
                                  <th
                                    className="text-center"
                                    style={{ width: "5%" }}
                                  >
                                    Delete
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {physiotherapyItems.map((row, index) => (
                                  <tr key={index}>
                                    <td>
                                      <input
                                        type="text"
                                        className="form-control"
                                        value={row.name}
                                        onChange={(e) =>
                                          handlePhysiotherapyChange(
                                            index,
                                            "name",
                                            e.target.value,
                                          )
                                        }
                                        placeholder="Enter nursing care name"
                                      />
                                    </td>
                                    <td>
                                      <select
                                        className="form-select"
                                        value={row.frequency || ""}
                                        onChange={(e) =>
                                          handlePhysiotherapyChange(
                                            index,
                                            "frequency",
                                            e.target.value,
                                          )
                                        }
                                      >
                                        <option value="">Select..</option>
                                        {allFrequencies.map((f) => (
                                          <option
                                            key={f.frequencyId}
                                            value={f.frequencyId}
                                          >
                                            {f.frequencyName}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td>
                                      <input
                                        type="number"
                                        className="form-control"
                                        value={row.days}
                                        onChange={(e) =>
                                          handlePhysiotherapyChange(
                                            index,
                                            "days",
                                            e.target.value,
                                          )
                                        }
                                        placeholder="0"
                                        min={0}
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="text"
                                        className="form-control"
                                        value={row.remarks}
                                        onChange={(e) =>
                                          handlePhysiotherapyChange(
                                            index,
                                            "remarks",
                                            e.target.value,
                                          )
                                        }
                                        placeholder="Enter remarks"
                                      />
                                    </td>
                                    <td className="text-center">
                                      <button
                                        className="btn btn-sm btn-success"
                                        onClick={handleAddPhysiotherapyItem}
                                      >
                                        +
                                      </button>
                                    </td>
                                    <td className="text-center">
                                      <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() =>
                                          handleRemovePhysiotherapyItem(index)
                                        }
                                        disabled={
                                          physiotherapyItems.length === 1 &&
                                          !physiotherapyItems[0].name &&
                                          !physiotherapyItems[0].frequency &&
                                          physiotherapyItems[0].days === "0" &&
                                          !physiotherapyItems[0].remarks
                                        }
                                      >
                                        −
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Surgery Advice Section */}
                <div className="card mb-3">
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={handleSurgeryAdviceOpen}
                  >
                    <h6 className="mb-0 fw-bold">Surgery Advice</h6>
                    <span>
                      {expandedSections.surgeryAdvice ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>
                  {expandedSections.surgeryAdvice && (
                    <div className="card-body">

                      <div className="d-flex align-items-center gap-4">
                        {/* Surgery Action */}
                        <h4 class="fw-bold mb-0">Surgery Action <span className="text-danger">*</span></h4>

                        {/* Advise / Schedule radio buttons */}
                        <div className="radio-options">
                          <label class="radioLabel">
                            <input
                              type="radio"
                              name="surgeryActionType"
                              value="advise"
                              checked={surgeryActionType === "advise"}
                              onChange={() => setSurgeryActionType("advise")} />
                            <span>Advise</span>
                          </label>
                          <label class="radioLabel">
                            <input
                              type="radio"
                              name="surgeryActionType"
                              value="schedule"
                              checked={surgeryActionType === "schedule"}
                              onChange={() => setSurgeryActionType("schedule")} />
                            <span>Schedule</span>
                          </label>
                        </div>
                      </div>

                      {/* advise data */}
                      {surgeryActionType === "advise" && (
                        <>
                          <div class="row mt-3">
                            <div class="col-md-12">
                              <label class="form-label fw-bold">Surgery Advice</label>
                              <textarea
                                class="form-control"
                                rows="6"
                                placeholder="Enter surgery advice / recommendations..."
                                style={{ height: "60px" }}
                                value={surgeryAdviseText}
                                onChange={(e) => setSurgeryAdviseText(e.target.value)}
                              ></textarea>
                            </div>
                          </div>
                        </>
                      )}

                      {/* schedule data */}
                      {surgeryActionType === "schedule" && (
                        <>
                          <div className="row align-items-center mt-3">
                            <div className="col-auto">
                              <label className="form-label small fw-bold d-block">
                                Surgery Level
                              </label>
                              <div className="d-flex gap-3 align-items-center">
                                <div className="form-check mb-0">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="surgeryType"
                                    id="major"
                                    checked={surgeryType === "major"}
                                    onChange={() =>
                                      handleSurgeryTypeChange("major")
                                    }
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor="major"
                                  >
                                    Major
                                  </label>
                                </div>
                                <div className="form-check mb-0">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="surgeryType"
                                    id="minor"
                                    checked={surgeryType === "minor"}
                                    onChange={() =>
                                      handleSurgeryTypeChange("minor")
                                    }
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor="minor"
                                  >
                                    Minor
                                  </label>
                                </div>
                              </div>
                            </div>

                            <div className="col-auto" style={{ minWidth: "180px" }}>
                              <label className="form-label small fw-bold mb-1">
                                OT <span className="text-danger">*</span>
                              </label>
                              <select
                                className="form-select form-select-sm"
                                value={selectedOT}
                                onChange={(e) => handleOTChange(e.target.value)}
                              >
                                <option value="">Select OT</option>
                                {otOptions.map((ot) => (
                                  <option key={ot.otId} value={ot.otId}>
                                    {ot.otCode} - {ot.otName}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="col-auto">
                              <label className="form-label small fw-bold mb-1">
                                Surgery Date <span className="text-danger">*</span>
                              </label>
                              <input
                                type="date"
                                className="form-control form-control-sm"
                                value={surgeryDate}
                                onChange={(e) =>
                                  handleSurgeryDateChange(e.target.value)
                                }
                                min={getToday()}
                              />
                            </div>

                            <div className="col-auto">
                              <label className="form-label small fw-bold mb-1">
                                Start Time <span className="text-danger">*</span>
                              </label>
                              <input
                                type="time"
                                className={`form-control form-control-sm ${surgeryStartTime &&
                                  surgeryEndTime &&
                                  !validateSurgeryTimes(
                                    surgeryStartTime,
                                    surgeryEndTime,
                                  )
                                  ? "is-invalid"
                                  : ""
                                  }`}
                                value={surgeryStartTime}
                                onChange={(e) =>
                                  handleSurgeryStartTimeChange(e.target.value)
                                }
                              />
                            </div>

                            <div className="col-auto">
                              <label className="form-label small fw-bold mb-1">
                                End Time <span className="text-danger">*</span>
                              </label>
                              <input
                                type="time"
                                className={`form-control form-control-sm ${surgeryStartTime &&
                                  surgeryEndTime &&
                                  !validateSurgeryTimes(
                                    surgeryStartTime,
                                    surgeryEndTime,
                                  )
                                  ? "is-invalid"
                                  : ""
                                  }`}
                                value={surgeryEndTime}
                                onChange={(e) =>
                                  handleSurgeryEndTimeChange(e.target.value)
                                }
                              />
                            </div>

                            <div className="col-auto">
                              <label className="form-label small fw-bold mb-1 d-block opacity-0">
                                OTCalendar
                              </label>
                              <button
                                className="btn btn-sm btn-primary"
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowOtCalendarModal(true);
                                }}
                                style={{ fontSize: "12px" }}
                              >
                                OTCalendar
                              </button>
                            </div>
                          </div>

                          <div className="table-responsive" style={{ overflow: "visible" }}>
                            <table className="table table-bordered">
                              <thead style={{ backgroundColor: "#b0c4de" }}>
                                <tr>
                                  <th style={{ width: "10%" }}>S.No</th>
                                  <th style={{ width: "75%" }}>Surgery</th>
                                  <th style={{ width: "5%" }}>Add</th>
                                  <th style={{ width: "5%" }}>Delete</th>
                                </tr>
                              </thead>
                              <tbody>
                                {surgeryItems.map((item, index) => (
                                  <tr key={index}>
                                    <td className="text-center">{index + 1}</td>
                                    <td>
                                      <div
                                        className="position-relative"
                                        style={{ width: "100%", zIndex: 20 }}
                                      >
                                        <input
                                          type="text"
                                          className="form-control"
                                          placeholder="Search Surgery..."
                                          value={item.surgeryName || ""}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            const newItems = [...surgeryItems];
                                            newItems[index] = {
                                              ...newItems[index],
                                              surgeryId: null,
                                              surgeryName: value,
                                            };
                                            setSurgeryItems(newItems);
                                            setSurgerySearchInput(value);
                                            setSelectedSurgeryIndex(index);
                                            setIsSurgeryDropdownVisible(true);
                                          }}
                                          onClick={async (e) => {
                                            e.stopPropagation();
                                            if (!surgeryMasterLoadedRef.current) {
                                              await fetchSurgeryMasterData();
                                            }
                                            setIsSurgeryDropdownVisible(true);
                                            setSelectedSurgeryIndex(index);
                                          }}
                                          onFocus={async () => {
                                            if (!surgeryMasterLoadedRef.current) {
                                              await fetchSurgeryMasterData();
                                            }
                                            setIsSurgeryDropdownVisible(true);
                                            setSelectedSurgeryIndex(index);
                                          }}
                                          onBlur={() => {
                                            setTimeout(() => {
                                              setIsSurgeryDropdownVisible(false);
                                              setSelectedSurgeryIndex(null);
                                            }, 200);
                                          }}
                                          autoComplete="off"
                                        />

                                        {isSurgeryDropdownVisible &&
                                          selectedSurgeryIndex === index && (
                                            <div
                                              className="border rounded mt-1 bg-white position-absolute w-100"
                                              style={{
                                                maxHeight: "220px",
                                                zIndex: 9999,
                                                overflowY: "auto",
                                                boxShadow:
                                                  "0 2px 8px rgba(0,0,0,0.15)",
                                                top: "100%",
                                                left: 0,
                                              }}
                                            >
                                              {surgeryOptions.length > 0 ? (
                                                surgeryOptions
                                                  .filter((surgery) => {
                                                    const query =
                                                      surgerySearchInput?.toLowerCase() ||
                                                      "";
                                                    const isSearchMatch =
                                                      surgery.surgeryName
                                                        ?.toLowerCase()
                                                        .includes(query) ||
                                                      surgery.surgeryCode
                                                        ?.toLowerCase()
                                                        .includes(query);
                                                    const selectedIds =
                                                      getSelectedSurgeryIds(index);
                                                    return (
                                                      isSearchMatch &&
                                                      !selectedIds.includes(
                                                        Number(surgery.surgeryId),
                                                      )
                                                    );
                                                  })
                                                  .map((surgery) => (
                                                    <div
                                                      key={surgery.surgeryId}
                                                      className="p-2 cursor-pointer hover:bg-light"
                                                      style={{
                                                        cursor: "pointer",
                                                        borderBottom:
                                                          "1px solid #f0f0f0",
                                                      }}
                                                      onMouseDown={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleSurgerySelect(
                                                          surgery,
                                                          index,
                                                        );
                                                      }}
                                                    >
                                                      <strong>
                                                        {surgery.surgeryCode}
                                                      </strong>{" "}
                                                      - {surgery.surgeryName}
                                                    </div>
                                                  ))
                                              ) : (
                                                <div className="p-2 text-muted text-center">
                                                  {surgeryMasterLoadedRef.current
                                                    ? "No surgeries found"
                                                    : "Loading surgeries..."}
                                                </div>
                                              )}
                                            </div>
                                          )}
                                      </div>
                                    </td>
                                    <td className="text-center">
                                      <button className="btn btn-primary btnAdd" title="Add" onClick={handleAddSurgeryItem}><i class="icofont-plus"></i></button>
                                    </td>
                                    <td className="text-center">
                                      <button className="btn btn-outline-danger btnDel" title="Delete" onClick={() =>
                                        handleRemoveSurgeryItem(index)
                                      }
                                        disabled={surgeryItems.length === 1}><i class="icofont-trash"></i></button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}

                    </div>
                  )}
                </div>

                {/* Admission Advice Section */}
                <div className="card mb-3">
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("admissionAdvice")}
                  >
                    <h6 className="mb-0 fw-bold">Admission Advice</h6>
                    <span>
                      {expandedSections.admissionAdvice ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>
                  {expandedSections.admissionAdvice && (
                    <div className="card-body">
                      <div className="row">
                        <div className="col-md-12">
                          <div className="row">
                            <div className="col-md-3">
                              <div className="form-check d-flex align-items-center h-100">
                                <input
                                  className="form-check-input me-2"
                                  type="checkbox"
                                  id="admissionAdvised"
                                  checked={admissionAdvised}
                                  onChange={handleAdmissionAdvisedChange}
                                />

                                <label
                                  className="form-check-label fw-bold"
                                  htmlFor="admissionAdvised"
                                >
                                  Admission Advised
                                </label>
                              </div>
                            </div>
                          </div>

                          {admissionAdvised && (
                            <div className="border-top pt-3 mt-3">
                              <div className="row g-3">
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Admission Date
                                  </label>
                                  <input
                                    type="date"
                                    className={`form-control ${errors.admissionDate ? "is-invalid" : ""}`}
                                    value={admissionDate}
                                    onChange={(e) => {
                                      setAdmissionDate(e.target.value);
                                      if (errors.admissionDate) {
                                        setErrors((prev) => ({
                                          ...prev,
                                          admissionDate: "",
                                        }));
                                      }
                                    }}
                                  />
                                  {errors.admissionDate && (
                                    <div className="invalid-feedback d-block">
                                      {errors.admissionDate}
                                    </div>
                                  )}
                                </div>
                                <div className="col-md-9">
                                  <label className="form-label fw-bold">
                                    Admission Notes{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <textarea
                                    className={`form-control ${errors.admissionRemarks ? "is-invalid" : ""}`}
                                    rows={3}
                                    value={admissionRemarks}
                                    onChange={(e) => {
                                      setAdmissionRemarks(e.target.value);
                                      if (errors.admissionRemarks) {
                                        setErrors((prev) => ({
                                          ...prev,
                                          admissionRemarks: "",
                                        }));
                                      }
                                    }}
                                    placeholder="Enter admission advice"
                                  ></textarea>
                                  {errors.admissionRemarks && (
                                    <div className="invalid-feedback d-block">
                                      {errors.admissionRemarks}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="row g-3 mt-3">
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Ward Category
                                  </label>
                                  <select
                                    className={`form-select ${errors.wardCategory ? "is-invalid" : ""}`}
                                    value={wardCategory}
                                    onChange={(e) =>
                                      handleWardCategoryChange(
                                        Number(e.target.value),
                                      )
                                    }
                                  >
                                    <option value="">
                                      Select Ward Category
                                    </option>
                                    {wardCategories.map((category) => (
                                      <option
                                        key={category.categoryId}
                                        value={category.categoryId}
                                      >
                                        {category.categoryName}
                                      </option>
                                    ))}
                                  </select>
                                  {errors.wardCategory && (
                                    <div className="invalid-feedback d-block">
                                      {errors.wardCategory}
                                    </div>
                                  )}
                                </div>
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Care Level
                                  </label>
                                  <input
                                    type="text"
                                    className={`form-control ${errors.admissionCareLevel ? "is-invalid" : ""}`}
                                    value={admissionCareLevelName}
                                    readOnly
                                  />
                                  {errors.admissionCareLevel && (
                                    <div className="invalid-feedback d-block">
                                      {errors.admissionCareLevel}
                                    </div>
                                  )}
                                </div>
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Ward Name/Dept Name{" "}
                                    <span className="text-danger">*</span>
                                  </label>
                                  <select
                                    className={`form-select ${errors.wardName ? "is-invalid" : ""}`}
                                    value={wardName}
                                    onChange={(e) =>
                                      handleWardNameChange(
                                        Number(e.target.value),
                                      )
                                    }
                                    disabled={!wardCategory}
                                  >
                                    <option value="">Select Ward/Dept</option>
                                    {wardDepartments.map((dept) => (
                                      <option
                                        key={dept.wardId}
                                        value={dept.wardId}
                                      >
                                        {dept.wardName}
                                      </option>
                                    ))}
                                  </select>
                                  {errors.wardName && (
                                    <div className="invalid-feedback d-block">
                                      {errors.wardName}
                                    </div>
                                  )}
                                </div>
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Admission Priority (Optional)
                                  </label>
                                  <select
                                    className="form-select"
                                    value={admissionPriority}
                                    onChange={(e) =>
                                      setAdmissionPriority(e.target.value)
                                    }
                                  >
                                    {admissionPriorities.map((priority) => (
                                      <option key={priority} value={priority}>
                                        {priority}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="row g-3 mt-3">
                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Occupied Bed
                                  </label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={occupiedBeds}
                                    readOnly
                                  />
                                </div>

                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Vacant Bed
                                  </label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={vacantBeds}
                                    readOnly
                                  />
                                </div>

                                <div className="col-md-3">
                                  <label className="form-label fw-bold">
                                    Cleaning Bed
                                  </label>
                                  <input
                                    type="text"
                                    className="form-control"
                                    value={cleaningBeds}
                                    readOnly
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Referral Section (Enhanced) */}
                <div className="card mb-3">
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("referral")}
                  >
                    <h6 className="mb-0 fw-bold">Referral</h6>
                    <span>
                      {expandedSections.referral ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>
                  {expandedSections.referral && (
                    <div className="card-body">

                      <div className="d-flex align-items-center gap-4">
                        {/* Referral Advised checkbox */}
                        <label class="form-check-label">
                          <input
                            class="form-check-input"
                            type="checkbox"
                            checked={referralAdvised}
                            onChange={handleReferralAdvisedToggle}
                          />
                          <span>Referral Advised</span>
                        </label>

                        {/* Internal / External radio buttons */}
                        {referralAdvised && (
                          <div className="radio-options">
                            <label class="radioLabel">
                              <input
                                type="radio"
                                name="referralType"
                                value="internal"
                                checked={referralType === "internal"}
                                onChange={() => handleReferralTypeChange("internal")}
                              />
                              <span>Internal</span>
                            </label>
                            <label class="radioLabel">
                              <input
                                type="radio"
                                name="referralType"
                                value="external"
                                checked={referralType === "external"}
                                onChange={() => handleReferralTypeChange("external")}
                              />
                              <span>External</span>
                            </label>
                          </div>
                        )}
                      </div>

                      {/* Internal data */}
                      {referralAdvised && referralType === "internal" && (
                        <div className="internal-data mt-3">
                          <h4 className="fw-bold mb-3">Internal Referral</h4>
                          <div class="row">

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Specialty <span>*</span></label>
                              <select
                                class={`form-select ${errors.referralDepartmentId ? "is-invalid" : ""}`}
                                value={referralDepartmentId}
                                onChange={(e) => handleReferralSpecialtyChange(e.target.value)}
                                disabled={referralSpecialtyLoading}
                              >
                                <option value="">
                                  {referralSpecialtyLoading ? "Loading..." : "Select Specialty"}
                                </option>
                                {referralSpecialties.map((dept) => (
                                  <option key={dept.id} value={dept.id}>
                                    {dept.departmentName}
                                  </option>
                                ))}
                              </select>
                              {errors.referralDepartmentId && (
                                <div className="invalid-feedback d-block">
                                  {errors.referralDepartmentId}
                                </div>
                              )}
                            </div>

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Doctor Name <span>*</span></label>
                              <select
                                class={`form-select ${errors.internalRefDoctorId ? "is-invalid" : ""}`}
                                value={internalRefDoctorId}
                                onChange={(e) => setInternalRefDoctorId(e.target.value)}
                                disabled={!referralDepartmentId || referralDoctorLoading}
                              >
                                <option value="">
                                  {referralDoctorLoading
                                    ? "Loading..."
                                    : !referralDepartmentId
                                      ? "Select Specialty first"
                                      : "Select Doctor"}
                                </option>
                                {referralDoctors.map((doc) => (
                                  <option key={doc.userId} value={doc.userId}>
                                    {[doc.firstName, doc.middleName, doc.lastName]
                                      .filter(Boolean)
                                      .join(" ")}
                                  </option>
                                ))}
                              </select>
                              {errors.internalRefDoctorId && (
                                <div className="invalid-feedback d-block">
                                  {errors.internalRefDoctorId}
                                </div>
                              )}
                            </div>

                            <div class="col-md-6">
                              <label class="form-label fw-bold">Referral Notes <span>*</span></label>
                              <textarea
                                class={`form-control ${errors.referralNotes ? "is-invalid" : ""}`}
                                rows="6"
                                placeholder="Enter Referral Notes"
                                style={{ height: "60px" }}
                                value={referralNotes}
                                onChange={(e) => {
                                  setReferralNotes(e.target.value);
                                  if (errors.referralNotes) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      referralNotes: "",
                                    }));
                                  }
                                }}
                              ></textarea>
                              {errors.referralNotes && (
                                <div className="invalid-feedback d-block">
                                  {errors.referralNotes}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* External data */}
                      {referralAdvised && referralType === "external" && (
                        <div className="external-data mt-3">
                          <h4 className="fw-bold mb-3">External Referral</h4>
                          <div class="row">

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Specialty <span>*</span></label>
                              <select
                                class={`form-select ${errors.referralDepartmentId ? "is-invalid" : ""}`}
                                value={referralDepartmentId}
                                onChange={(e) => setReferralDepartmentId(e.target.value)}
                                disabled={referralSpecialtyLoading}
                              >
                                <option value="">
                                  {referralSpecialtyLoading ? "Loading..." : "Select Specialty"}
                                </option>
                                {referralSpecialties.map((dept) => (
                                  <option key={dept.id} value={dept.id}>
                                    {dept.departmentName}
                                  </option>
                                ))}
                              </select>
                              {errors.referralDepartmentId && (
                                <div className="invalid-feedback d-block">
                                  {errors.referralDepartmentId}
                                </div>
                              )}
                            </div>

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Doctor Name</label>
                              <input
                                type="text"
                                class="form-control"
                                placeholder="Enter Doctor Name"
                                value={externalReferralDoctorName}
                                onChange={(e) => setExternalReferralDoctorName(e.target.value)}
                              />
                            </div>

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Hospital Name <span>*</span></label>
                              <input
                                type="text"
                                class={`form-control ${errors.referredHospitalName ? "is-invalid" : ""}`}
                                placeholder="Enter Hospital Name"
                                value={externalReferredHospitalName}
                                onChange={(e) => {
                                  setExternalReferredHospitalName(e.target.value);
                                  if (errors.referredHospitalName) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      referredHospitalName: "",
                                    }));
                                  }
                                }}
                              />
                              {errors.referredHospitalName && (
                                <div className="invalid-feedback d-block">
                                  {errors.referredHospitalName}
                                </div>
                              )}
                            </div>

                            <div class="col-md-3">
                              <label class="form-label fw-bold">Referral Notes</label>
                              <textarea
                                class={`form-control ${errors.referralNotes ? "is-invalid" : ""}`}
                                rows="6"
                                placeholder="Enter Referral Notes"
                                style={{ height: "60px" }}
                                value={referralNotes}
                                onChange={(e) => {
                                  setReferralNotes(e.target.value);
                                  if (errors.referralNotes) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      referralNotes: "",
                                    }));
                                  }
                                }}
                              ></textarea>
                              {errors.referralNotes && (
                                <div className="invalid-feedback d-block">
                                  {errors.referralNotes}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Hidden old referral UI – kept but not displayed */}
                      <div className="row mb-3" style={{ display: "none" }}>
                        <div className="col-md-2">
                          <label className="form-label fw-bold">Referral</label>
                          <div className="d-flex gap-3">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="isReferred"
                                id="referralNo"
                                value="No"
                                checked={referralData.isReferred === "No"}
                                onChange={(e) =>
                                  handleReferralChange(
                                    "isReferred",
                                    e.target.value,
                                  )
                                }
                              />
                              <label
                                className="form-check-label"
                                htmlFor="referralNo"
                              >
                                No
                              </label>
                            </div>
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="isReferred"
                                id="referralYes"
                                value="Yes"
                                checked={referralData.isReferred === "Yes"}
                                onChange={(e) =>
                                  handleReferralChange(
                                    "isReferred",
                                    e.target.value,
                                  )
                                }
                              />
                              <label
                                className="form-check-label"
                                htmlFor="referralYes"
                              >
                                Yes
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="card mb-3">
                  <div
                    className="card-header  border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("followUp")}
                  >
                    <h6 className="mb-0 fw-bold">Follow Up</h6>
                    <span>
                      {expandedSections.followUp ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>

                  {expandedSections.followUp && (
                    <div className="card-body">
                      <div className="d-flex align-items-center gap-4">

                        <label class="form-check-label">
                          <input class="form-check-input" type="checkbox" checked={Boolean(followUps.followUpFlag)}
                            onChange={handleFollowUpChange} />
                          <span>Follow Up</span>
                        </label>

                        {followUps.followUpFlag && <div className="d-flex align-items-center gap-4">
                          <div className="d-flex align-items-center gap-2">
                            <label className="form-label mb-0">
                              Number of days
                            </label>
                            <input
                              type="number"
                              min={0}
                              className={`form-control ${errors.noOfFollowDays ? "is-invalid" : ""}`}
                              value={followUps.noOfFollowDays}
                              onChange={(e) => {
                                const days = e.target.value;
                                setFollowUps({
                                  ...followUps,
                                  noOfFollowDays: days,
                                  followUpDate: calculateFollowUpDate(days),
                                });
                                if (
                                  errors.noOfFollowDays ||
                                  errors.followUpDate
                                ) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    noOfFollowDays: "",
                                    followUpDate: "",
                                  }));
                                }
                              }}
                              style={{ width: "120px" }}
                              disabled={!followUps.followUpFlag}
                            />
                            {errors.noOfFollowDays && (
                              <div className="invalid-feedback d-block">
                                {errors.noOfFollowDays}
                              </div>
                            )}
                          </div>

                          <div className="d-flex align-items-center gap-2">
                            <label className="form-label mb-0">
                              Follow Up date
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              style={{ width: "170px" }}
                              value={formatDateForDisplay(
                                followUps.followUpDate,
                              )}
                              readOnly
                            />
                          </div>
                        </div>
                        }


                      </div>
                    </div>
                  )}
                </div>

                {/* Doctor's Remarks Section */}
                <div className="card mb-3">
                  <div
                    className="card-header border-bottom-1 d-flex justify-content-between align-items-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleSection("remarks")}
                  >
                    <h6 className="mb-0 fw-bold">Doctor's Advice</h6>
                    <span>
                      {expandedSections.remarks ? (<i class="icofont-minus"></i>) : (<i class="icofont-plus"></i>)}
                    </span>
                  </div>

                  {expandedSections.remarks && (
                    <div className="card-body">
                      <div className="d-flex align-items-center gap-2">
                        <textarea
                          className="form-control"
                          style={{ height: "40px", flex: "1" }}
                          rows={4}
                          value={doctorRemarksText}
                          onChange={(e) =>
                            setDoctorRemarksText(e.target.value)
                          }
                          placeholder="Doctor's remarks will be populated here"
                        />
                        <button class="btn-view" onClick={(e) => {
                          e.stopPropagation();
                          openPopup("doctorRemark");
                        }}><i class="icofont-plus"></i></button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-4">

                  <div className="">
                    <button className="btn btnOutline" onClick={handleBackToList}>
                      <i class="icofont-arrow-left"></i> <span>Back</span>
                    </button>
                  </div>
                  <div className="">
                    <button className="btn btnOutline me-3" onClick={handleResetForm}>Reset</button>
                    <button className="btn btn-primary me-3" onClick={handleSubmit} disabled={isSubmitting} type="button">
                      {isSubmitting ? (
                        <>
                          <i className="mdi mdi-loading mdi-spin"></i>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          Submit
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        <InvestigationModal
          show={showInvestigationModal}
          onClose={handleCloseInvestigationModal}
          templateType={investigationModalType}
          doctorId={currentDoctorId}
          onTemplateSaved={(template) => {
            fetchInvestigationTemplates(1, currentDoctorId);
          }}
        />

        <TreatmentModal
          show={showTreatmentModal}
          onClose={handleCloseTreatmentModal}
          templateType={treatmentModalType}
          doctorId={currentDoctorId}
          onTemplateSaved={() => {
            opdTemplateLoadedRef.current = false;
            fetchOpdTemplateData(currentDoctorId);
          }}
        />

        {showOtCalendarModal && (
          <div
            className="modal fade show"
            style={{
              display: "block",
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 1055,
            }}
            tabIndex="-1"
            onClick={() => setShowOtCalendarModal(false)}
          >
            <div
              className="modal-dialog modal-lg"
              style={{
                width: "calc(100vw - 310px)",
                left: "285px",
                maxWidth: "none",
                height: "100vh",
                margin: "3vh auto",
                position: "fixed",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content">
                <div className="modal-header">
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowOtCalendarModal(false)}
                  ></button>
                </div>
                <div
                  className="modal-body"
                  style={{
                    overflowY: "auto",
                    flex: "1 1 auto",
                    maxHeight: "calc(90vh - 120px)",
                  }}
                >
                  <OTDashboard />
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowOtCalendarModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showCurrentMedicationModal && (
          <div
            className="modal fade show"
            style={{
              display: "block",
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 1055,
            }}
            tabIndex="-1"
            onClick={() => setShowCurrentMedicationModal(false)}
          >
            <div
              className="modal-dialog modal-lg"
              style={{
                width: "calc(100vw - 310px)",
                left: "285px",
                maxWidth: "none",
                height: "90vh",
                margin: "5vh auto",
                position: "fixed",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content">
                <div
                  className="modal-header"
                  style={{
                    backgroundColor: "#6aab9c",
                    color: "white",
                    borderBottom: "1px solid #6aab9c",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "8px 8px 0 0",
                  }}
                >
                  <h5 className="modal-title">Current Medication</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowCurrentMedicationModal(false)}
                  ></button>
                </div>
                <div
                  className="modal-body"
                  style={{
                    overflowY: "auto",
                    flex: "1 1 auto",
                    maxHeight: "calc(90vh - 120px)",
                  }}
                >
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                      <thead style={{ backgroundColor: "#b0c4de" }}>
                        <tr>
                          <th style={{ minWidth: 30 }}>Sr. No.</th>
                          <th style={{ minWidth: 320 }}>Item Name</th>
                          <th className="text-center" style={{ minWidth: 70 }}>
                            Dosage
                          </th>
                          <th className="text-center" style={{ minWidth: 70 }}>
                            No. Of Days
                          </th>
                          <th className="text-center" style={{ minWidth: 110 }}>
                            Frequency
                          </th>
                          <th className="text-center" style={{ minWidth: 70 }}>
                            Total
                          </th>
                          <th style={{ minWidth: 130 }}>Department</th>
                          <th className="text-center" style={{ minWidth: 50 }}>
                            Stop
                          </th>
                          <th className="text-center" style={{ minWidth: 50 }}>
                            Repeat
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentMedications.length > 0 ? (
                          currentMedications.map((medication, index) => (
                            <tr key={medication.id || index}>
                              <td>{index + 1}</td>
                              <td>{medication.drugName}</td>
                              <td className="text-center">
                                {medication.dosage}
                              </td>
                              <td className="text-center">{medication.days}</td>
                              <td className="text-center">
                                {medication.frequency}
                              </td>
                              <td className="text-center">
                                {medication.total}
                              </td>
                              <td>{medication.department}</td>
                              <td className="text-center">
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={
                                    currentMedicationActions[medication.id] ===
                                    "stop"
                                  }
                                  onChange={() =>
                                    handleCurrentMedicationAction(
                                      medication,
                                      "stop",
                                    )
                                  }
                                />
                              </td>
                              <td className="text-center">
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={
                                    currentMedicationActions[medication.id] ===
                                    "repeat"
                                  }
                                  onChange={() =>
                                    handleCurrentMedicationAction(
                                      medication,
                                      "repeat",
                                    )
                                  }
                                />
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="12" className="text-center text-muted">
                              No current medication found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {Object.values(currentMedicationActions).some(Boolean) && (
                    <div className="card mt-3">
                      <div className="card-header py-2">
                        <h6 className="mb-0 fw-bold">Selected Medications</h6>
                      </div>
                      <div className="card-body">
                        <div className="d-flex flex-wrap gap-2">
                          {currentMedications
                            .filter((medication) =>
                              Boolean(currentMedicationActions[medication.id]),
                            )
                            .map((medication) => (
                              <span
                                key={medication.id}
                                className={`badge ${currentMedicationActions[medication.id] ===
                                  "repeat"
                                  ? "bg-primary"
                                  : "bg-danger"
                                  }`}
                              >
                                {medication.drugName} -{" "}
                                {currentMedicationActions[medication.id] ===
                                  "repeat"
                                  ? "Repeat"
                                  : "Stop"}
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowCurrentMedicationModal(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showTreatmentAdviceModal && (
          <div
            className="modal d-block"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">TREATMENT ADVICE TEMPLATE</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowTreatmentAdviceModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="table-responsive">
                    <table className="table table-bordered">
                      <thead style={{ backgroundColor: "#b0c4de" }}>
                        <tr>
                          <th style={{ width: "5%" }}></th>
                          <th style={{ width: "95%" }}>Template Values</th>
                        </tr>
                      </thead>
                      <tbody>
                        {treatmentAdviceTemplates.map((advice, index) => (
                          <tr key={index}>
                            <td>
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={selectedTreatmentAdviceItems.includes(
                                  index,
                                )}
                                onChange={() =>
                                  handleTreatmentAdviceCheckboxChange(index)
                                }
                              />
                            </td>
                            <td>{advice}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-primary"
                    onClick={handleSaveTreatmentAdvice}
                  >
                    OK
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowTreatmentAdviceModal(false)}
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showPopup && (
          <ClinicalHistoryPopup
            show={showPopup}
            onClose={handleCloseClinicalHistoryPopup}
            onPsychiatristSave={setPsychiatristAssessment}
            psychiatristValue={psychiatristAssessment}
            visitsData={previousVisitsData}
            vitalsData={previousVitalsData}
            psychiatristHistoryData={previousPsychiatristData}
            psychiatristHistoryLoading={psychiatristLoading}
            psychiatristHistoryCurrentPage={psychiatristCurrentPage}
            psychiatristHistoryTotalPages={psychiatristTotalPages}
            psychiatristHistoryTotalElements={psychiatristTotalElements}
            psychiatristHistoryPageSize={psychiatristPageSize}
            onPsychiatristHistoryPageChange={handlePsychiatristPageChange}
            selectedPsychiatristHistory={selectedPsychiatristHistory}
            setSelectedPsychiatristHistory={setSelectedPsychiatristHistory}
            showPsychiatristDetailModal={showPsychiatristDetailModal}
            setShowPsychiatristDetailModal={setShowPsychiatristDetailModal}
            popupType={clinicalPopupType}
            currentPage={
              clinicalPopupType === "visits"
                ? visitsCurrentPage
                : clinicalPopupType === "psychiatrist-history"
                  ? psychiatristCurrentPage
                  : clinicalPopupType === "lab-investigations"
                    ? labInvestigationsCurrentPage
                    : clinicalPopupType === "radiology-history"
                      ? radiologyHistoryCurrentPage
                      : vitalsCurrentPage
            }
            totalPages={
              clinicalPopupType === "visits"
                ? visitsTotalPages
                : clinicalPopupType === "psychiatrist-history"
                  ? psychiatristTotalPages
                  : clinicalPopupType === "lab-investigations"
                    ? 0
                    : clinicalPopupType === "radiology-history"
                      ? 0
                      : vitalsTotalPages
            }
            totalElements={
              clinicalPopupType === "visits"
                ? visitsTotalElements
                : clinicalPopupType === "psychiatrist-history"
                  ? psychiatristTotalElements
                  : clinicalPopupType === "lab-investigations"
                    ? labInvestigationsTotalElements
                    : clinicalPopupType === "radiology-history"
                      ? radiologyHistoryTotalElements
                      : vitalsTotalElements
            }
            pageSize={
              clinicalPopupType === "visits"
                ? visitsPageSize
                : clinicalPopupType === "psychiatrist-history"
                  ? psychiatristPageSize
                  : clinicalPopupType === "lab-investigations"
                    ? labInvestigationsPageSize
                    : clinicalPopupType === "radiology-history"
                      ? radiologyHistoryPageSize
                      : vitalsPageSize
            }
            onPageChange={
              clinicalPopupType === "visits"
                ? handleVisitsPageChange
                : clinicalPopupType === "psychiatrist-history"
                  ? handlePsychiatristPageChange
                  : clinicalPopupType === "lab-investigations"
                    ? handleLabInvestigationsPageChange
                    : clinicalPopupType === "radiology-history"
                      ? handleRadiologyHistoryPageChange
                      : handleVitalsPageChange
            }
            isLoading={
              clinicalPopupType === "visits"
                ? visitsLoading
                : clinicalPopupType === "psychiatrist-history"
                  ? psychiatristLoading
                  : clinicalPopupType === "lab-investigations"
                    ? false
                    : clinicalPopupType === "radiology-history"
                      ? false
                      : vitalsLoading
            }
            patientId={selectedPatient?.patientId}
            visitId={selectedPatient?.visitId}


            // NEW props
            labInvestigationsData={labInvestigationsData}
            labInvestigationsLoading={labInvestigationsLoading}
            labInvestigationsCurrentPage={labInvestigationsCurrentPage}
            labInvestigationsTotalElements={labInvestigationsTotalElements}
            labInvestigationsPageSize={labInvestigationsPageSize}
            onLabInvestigationsPageChange={handleLabInvestigationsPageChange}

            radiologyHistoryData={radiologyHistoryData}
            radiologyHistoryLoading={radiologyHistoryLoading}
            radiologyHistoryCurrentPage={radiologyHistoryCurrentPage}
            radiologyHistoryTotalElements={radiologyHistoryTotalElements}
            radiologyHistoryPageSize={radiologyHistoryPageSize}
            onRadiologyHistoryPageChange={handleRadiologyHistoryPageChange}
          />
        )}

        {confirmationPopup.show &&
          createPortal(
            <div
              className="modal fade show"
              style={{
                display: "block",
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 9999,
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">
                      {confirmationPopup.type === "success"
                        ? "Success"
                        : confirmationPopup.type === "warning"
                          ? "Confirm Close"
                          : "Information"}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => handleConfirmPopupClose(false)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="text-center">
                      {confirmationPopup.type === "success" ? (
                        <i
                          className="mdi mdi-check-circle"
                          style={{ fontSize: "48px", color: "#28a745" }}
                        ></i>
                      ) : confirmationPopup.type === "warning" ? (
                        <i
                          className="mdi mdi-alert-circle"
                          style={{ fontSize: "48px", color: "#ffc107" }}
                        ></i>
                      ) : (
                        <i
                          className="mdi mdi-alert-circle"
                          style={{ fontSize: "48px", color: "#dc3545" }}
                        ></i>
                      )}
                      <p className="mt-3">{confirmationPopup.message}</p>
                    </div>
                  </div>
                  <div className="modal-footer justify-content-center">
                    {confirmationPopup.onConfirm && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleConfirmPopupClose(true)}
                      >
                        {confirmationPopup.confirmText || "Yes"}
                      </button>
                    )}
                    {confirmationPopup.onCancel && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleConfirmPopupClose(false)}
                      >
                        {confirmationPopup.cancelText || "No"}
                      </button>
                    )}
                    {!confirmationPopup.onConfirm &&
                      !confirmationPopup.onCancel && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => handleConfirmPopupClose(true)}
                        >
                          OK
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}
      </div>
    );
  }

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div
              className="card-header"
              style={{
                background: "linear-gradient(90deg, #5b6bf7 0%, #6f7bf8 100%)",
                color: "#fff",
                padding: "0.75rem 1.25rem",
              }}
            >
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                <h4 className="card-title p-2 mb-0 text-white">
                  {departmentName
                    ? `${departmentName} Waiting List`
                    : "Waiting List"}
                </h4>

                <VisitSummaryStats />
              </div>
            </div>

            <div className="card-body">
              <div className="mb-4">
                <div className="row g-3 align-items-end">
                  <div className="col-md-3">
                    <label className="form-label fw-bold">
                      Doctor List <span>*</span>
                    </label>
                    <select
                      className="form-select"
                      value={searchFilters.doctorList}
                      onChange={(e) =>
                        handleFilterChange("doctorList", e.target.value)
                      }
                    >
                      <option value="">Select</option>
                      {doctorData.map((d) => (
                        <option key={d.userId} value={d.userId}>
                          {[d.firstName, d.middleName, d.lastName]
                            .filter(Boolean)
                            .join(" ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold">Mobile No.</label>
                    <input
                      type="text"
                      className="form-control"
                      value={searchFilters.mobileNo}
                      onChange={(e) =>
                        handleFilterChange("mobileNo", e.target.value)
                      }
                      maxLength={20}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold">Patient Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={searchFilters.patientName}
                      onChange={(e) =>
                        handleFilterChange("patientName", e.target.value)
                      }
                      maxLength={30}
                    />
                  </div>

                  <div className="col-md-3 d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-primary w-100"
                      onClick={handleSearch}
                      disabled={isSearching}
                    >
                      {isSearching ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          Searching...
                        </>
                      ) : (
                        <>
                          <i className="mdi mdi-magnify"></i> Search
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary w-100"
                      onClick={handleReset}
                    >
                      RESET
                    </button>
                  </div>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-bordered table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Token No.</th>
                      <th>Patient No.</th>
                      <th>Patient Name</th>
                      <th>Relation</th>
                      <th>Age</th>
                      <th>Gender</th>
                      <th>Visit Type</th>
                      <th>Action</th>
                      <th>Action</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="10" className="text-center py-4">
                          <div className="d-flex justify-content-center align-items-center gap-2">
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span>Loading waiting list...</span>
                          </div>
                        </td>
                      </tr>
                    ) : currentItems.length > 0 ? (
                      currentItems.map((item) => (
                        <tr key={item.id}>
                          <td className="text-center">
                            <span className="badge btn btn-primary fs-6 px-2 py-1 rounded-pill shadow-sm">
                              {item.tokenNo}
                            </span>
                          </td>
                          <td>{item.mobileNo}</td>
                          <td>{item.patientName}</td>
                          <td>{item.relation}</td>
                          <td>{item.age}</td>
                          <td>{item.gender}</td>
                          <td>{item.visitType}</td>

                          {/* 👈 Start Consultation button */}
                          <td>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={(e) => handleStartConsultation(item, e)}
                              disabled={startingVisitId === item.visitId}
                            >
                              {startingVisitId === item.visitId ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-1"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  Starting...
                                </>
                              ) : (
                                "START CONSULTATION"
                              )}
                            </button>
                          </td>

                          <td>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRelease(item.id);
                              }}
                            >
                              RELEASE
                            </button>
                          </td>

                          <td>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCloseRequest(item.visitId);
                              }}
                            >
                              CLOSE
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="10" className="text-center text-muted">
                          No records found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="statusBadges">
                <span className="badge bg-danger">Priority-1</span>
                <span className="badge bg-warning text-dark">Priority-2</span>
                <span className="badge bg-success">Priority-3</span>
              </div>

              <Pagination
                totalItems={waitingList.length}
                itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralMedicineWaitingList;