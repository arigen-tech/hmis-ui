import { useCallback, useEffect, useRef, useState } from "react";
import { getActiveStorage, getRequest, postRequest } from "../../../../service/apiService";
import {
    GET_USERS_BY_USER_TYPE,
    MAS_OT_TEAM_ROLE_GET_ALL,
    POST_OPERATIVE_RECOVERY,
    POST_RECOVERY_VITALS,
    SURGERY_ANAESTHESIA,
    SURGERY_DETAIL,
} from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const getLoggedInUserName = () => {
    const storage = getActiveStorage ? getActiveStorage() : sessionStorage;
    return (
        (storage && storage.getItem("loggedInUserName")) ||
        (storage && storage.getItem("userName")) ||
        (storage && storage.getItem("username")) ||
        localStorage.getItem("loggedInUserName") ||
        localStorage.getItem("userName") ||
        localStorage.getItem("username") ||
        sessionStorage.getItem("loggedInUserName") ||
        sessionStorage.getItem("userName") ||
        sessionStorage.getItem("username") ||
        ""
    );
};

const getCurrentDateValue = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
};

const getCurrentTimeValue = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
};

const AIRWAY_STATUS_OPTIONS = [
    "Patent",
    "Partially Obstructed",
    "Obstructed",
    "Requires Airway Support",
];

const OXYGEN_SUPPORT_OPTIONS = [
    "Room Air",
    "Nasal Cannula",
    "Oxygen Mask",
    "Non-Rebreather Mask",
    "CPAP/BiPAP",
    "Ventilator",
];

const NAUSEA_VOMITING_OPTIONS = [
    "None",
    "Nausea Only",
    "Vomiting",
    "Both",
];

const ACTIVE_BLEEDING_OPTIONS = ["Yes", "No"];

const CONSCIOUSNESS_OPTIONS = [
    "Alert",
    "Drowsy",
    "Responds to Voice",
    "Responds to Pain",
    "Unresponsive",
];

const CLEARANCE_STATUS_OPTIONS = [
    "Under Observation",
    "Cleared for Ward",
    "Cleared for ICU Transfer",
];

const normalizeRecoveryStatusCode = (statusCode) => {
    const code = String(statusCode || "").trim().toUpperCase();
    if (code === "U" || code === "UNDER_RECOVERY") return "UNDER_RECOVERY";
    if (code === "R" || code === "READY_FOR_TRANSFER") return "READY_FOR_TRANSFER";
    if (code === "T" || code === "TRANSFERRED" || code === "PATIENT_TRANSFERRED") {
        return "PATIENT_TRANSFERRED";
    }
    return "";
};

const RECOVERY_STATUS_OPTIONS = [
    { value: "UNDER_RECOVERY", label: "Under Recovery" },
    { value: "READY_FOR_TRANSFER", label: "Ready For Transfer" },
];

const getRecoveryStatusDisplay = (statusCode, statusName = "") => {
    const code = normalizeRecoveryStatusCode(statusCode);
    if (code === "UNDER_RECOVERY") {
        return { label: statusName || "Under Recovery", color: "#0f766e" };
    }
    if (code === "READY_FOR_TRANSFER") {
        return { label: statusName || "Ready For Transfer", color: "#15803d" };
    }
    if (code === "PATIENT_TRANSFERRED") {
        return { label: statusName || "Patient Transferred", color: "#0d6efd" };
    }
    return { label: statusName || "Pending for Recovery", color: "#d5650ab9" };
};

const PAIN_SCORE_OPTIONS = [
    { value: "0", label: "0 - No Pain" },
    { value: "1", label: "1 - Minimal" },
    { value: "2", label: "2 - Mild" },
    { value: "3", label: "3 - Mild" },
    { value: "4", label: "4 - Moderate" },
    { value: "5", label: "5 - Moderate" },
    { value: "6", label: "6 - Moderate" },
    { value: "7", label: "7 - Severe" },
    { value: "8", label: "8 - Severe" },
    { value: "9", label: "9 - Very Severe" },
    { value: "10", label: "10 - Worst Pain" },
];

const createInitialObservationForm = () => ({
    observationDate: getCurrentDateValue(),
    observationTime: getCurrentTimeValue(),
    recordedBy: getLoggedInUserName() || "-",
    bpSystolic: "",
    bpDiastolic: "",
    pulse: "",
    respiration: "",
    spo2: "",
    temperature: "",
    painScore: "",
    consciousness: "",
    oxygenSupport: "",
    notes: "",
});

const createInitialAdmissionForm = (patient = null) => ({
    recoveryRoom: patient?.roomName || patient?.wardName || "",
    recoveryBed: patient?.bedNumber || patient?.recoveryBed || patient?.recoveryBedNo || "",
    receivedDate: getCurrentDateValue(),
    receivedTime: getCurrentTimeValue(),
    receivedBy: getLoggedInUserName() || "-",
    handoverGivenBy: patient?.handoverGivenBy || "",
    receivingRemarks: "",
    surgeonInstructions: patient?.surgeonInstructions || "",
    anaesthetistInstructions: patient?.anaesthetistInstructions || "",
});

const createInitialAssessment = () => ({
    airwayStatus: "",
    oxygenSupport: "",
    nauseaVomiting: "",
    activeBleeding: "",
    consciousness: "",
    aldreteScore: "",
    clearanceStatus: "",
    clearedById: null,
    clearedByName: "",
    clearanceDateTime: formatDateTimeForDisplay(new Date(), "-"),
    assessmentRemarks: "",
});

const PostOperativeRecoveryTab = ({
    onRecoverySaved,
    onRecoveryStatusLoaded,
    selectedPatient = null,
    setOperativeRecovery,
    showPopup,
}) => {
    const onRecoveryStatusLoadedRef = useRef(onRecoveryStatusLoaded);
    useEffect(() => {
        onRecoveryStatusLoadedRef.current = onRecoveryStatusLoaded;
    }, [onRecoveryStatusLoaded]);
    const [addObservation, setAddObservation] = useState(false);
    const [observationModalMode, setObservationModalMode] = useState("add");
    const [savingObservation, setSavingObservation] = useState(false);
    const [savingAssessment, setSavingAssessment] = useState(false);
    const [vitalsList, setVitalsList] = useState([]);
    const [loadingVitals, setLoadingVitals] = useState(false);
    const [observationErrors, setObservationErrors] = useState({});
    const [observationForm, setObservationForm] = useState(createInitialObservationForm);
    const [admissionForm, setAdmissionForm] = useState(() =>
        createInitialAdmissionForm(selectedPatient)
    );
    const [formErrors, setFormErrors] = useState({});
    const selectedPatientStatus = normalizeRecoveryStatusCode(
        selectedPatient?.statusCode ?? selectedPatient?.recoveryStatus
    );
    const [recoveryStatus, setRecoveryStatus] = useState(() =>
        selectedPatientStatus === "UNDER_RECOVERY" ||
        selectedPatientStatus === "READY_FOR_TRANSFER"
            ? selectedPatientStatus
            : selectedPatientStatus === "PATIENT_TRANSFERRED"
              ? "READY_FOR_TRANSFER"
              : ""
    );
    const [savedRecoveryStatus, setSavedRecoveryStatus] = useState(selectedPatientStatus);
    const isReadyForTransferLocked =
        savedRecoveryStatus === "READY_FOR_TRANSFER" ||
        savedRecoveryStatus === "PATIENT_TRANSFERRED" ||
        selectedPatientStatus === "READY_FOR_TRANSFER" ||
        selectedPatientStatus === "PATIENT_TRANSFERRED";
    const [assessment, setAssessment] = useState(createInitialAssessment);

    const [clearedByOptions, setClearedByOptions] = useState([]);
    const [loadingClearedBy, setLoadingClearedBy] = useState(false);
    const [clearedBySearch, setClearedBySearch] = useState("");
    const [showClearedByDropdown, setShowClearedByDropdown] = useState(false);
    const clearedByWrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (clearedByWrapperRef.current && !clearedByWrapperRef.current.contains(e.target)) {
                setShowClearedByDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        let isMounted = true;
        const fetchAuthorizedDoctors = async () => {
            setLoadingClearedBy(true);
            try {
                const rolesRes = await getRequest(MAS_OT_TEAM_ROLE_GET_ALL);
                const rawRoles = Array.isArray(rolesRes?.response) ? rolesRes.response : [];
                const activeRoles = rawRoles.filter((r) => !r.status || String(r.status).toUpperCase() === "Y");
                const doctorRoles = activeRoles.filter((r) => {
                    const text = `${r.roleCode || ""} ${r.roleName || ""}`.toLowerCase();
                    return (
                        text.includes("surgeon") ||
                        text.includes("anaesthet") ||
                        text.includes("anesthet") ||
                        text.includes("doctor")
                    );
                });
                const targetRoles = doctorRoles.length > 0 ? doctorRoles : activeRoles;
                const uniqueUserTypeIds = Array.from(
                    new Set(
                        targetRoles
                            .map((r) => r.userTypeId)
                            .filter((id) => id !== null && id !== undefined && id !== "")
                    )
                );

                const usersMap = new Map();
                await Promise.all(
                    uniqueUserTypeIds.map(async (uId) => {
                        try {
                            const userRes = await getRequest(`${GET_USERS_BY_USER_TYPE}?userTypeId=${uId}`);
                            const list = Array.isArray(userRes?.response) ? userRes.response : [];
                            list.forEach((u) => {
                                if (u?.userId && !usersMap.has(u.userId)) {
                                    const fullName = (u.fullName || u.userName || u.name || "")
                                        .replace(/\s+/g, " ")
                                        .trim();
                                    if (fullName) {
                                        usersMap.set(u.userId, {
                                            userId: u.userId,
                                            fullName,
                                            designation: u.designationName || u.userTypeName || "",
                                        });
                                    }
                                }
                            });
                        } catch (err) {
                            console.error(`Error fetching users for userTypeId ${uId}:`, err);
                        }
                    })
                );

                if (isMounted) {
                    setClearedByOptions(
                        Array.from(usersMap.values()).sort((a, b) =>
                            a.fullName.localeCompare(b.fullName)
                        )
                    );
                }
            } catch (error) {
                console.error("Error loading authorized doctors / anaesthetists:", error);
                if (isMounted) setClearedByOptions([]);
            } finally {
                if (isMounted) setLoadingClearedBy(false);
            }
        };

        fetchAuthorizedDoctors();
        return () => {
            isMounted = false;
        };
    }, []);

    const handleAdmissionChange = (field, value) => {
        setAdmissionForm((prev) => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const handleAssessmentChange = (field, value) => {
        setAssessment((prev) => ({ ...prev, [field]: value }));
        if (formErrors[field]) {
            setFormErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const handleAldreteScoreChange = (raw) => {
        if (raw === "") {
            handleAssessmentChange("aldreteScore", "");
            return;
        }
        if (!/^\d{1,2}$/.test(raw)) return;
        const num = Number(raw);
        if (num >= 0 && num <= 10) {
            handleAssessmentChange("aldreteScore", raw);
        }
    };

    const filteredClearedByOptions = clearedByOptions.filter((doc) => {
        const query = clearedBySearch.trim().toLowerCase();
        if (!query) return true;
        return (
            doc.fullName.toLowerCase().includes(query) ||
            (doc.designation && doc.designation.toLowerCase().includes(query))
        );
    });

    const handleSelectClearedBy = (doc) => {
        setAssessment((prev) => ({
            ...prev,
            clearedById: doc.userId,
            clearedByName: doc.fullName,
        }));
        setClearedBySearch(doc.fullName);
        setShowClearedByDropdown(false);
        if (formErrors.clearedBy) {
            setFormErrors((prev) => ({ ...prev, clearedBy: "" }));
        }
    };

    const fetchVitalsList = useCallback(async (execId) => {
        const executionId = Number(execId) || 0;
        if (!executionId) {
            setVitalsList([]);
            return;
        }

        setLoadingVitals(true);
        try {
            const res = await getRequest(`${POST_RECOVERY_VITALS}/${executionId}`);
            const list = Array.isArray(res?.response)
                ? res.response
                : Array.isArray(res?.response?.content)
                    ? res.response.content
                    : [];
            setVitalsList(list);
        } catch (error) {
            if (error?.status !== 404) {
                console.error("Error fetching post-operative recovery vitals:", error);
            }
            setVitalsList([]);
        } finally {
            setLoadingVitals(false);
        }
    }, []);

    const applyRecoveryResponse = useCallback((data, fallbackPatient = null) => {
        if (!data || typeof data !== "object") return;

        const rawReceivedDt = data.receivedDatetime ? String(data.receivedDatetime) : "";
        const [recDatePart = "", recTimeRaw = ""] = rawReceivedDt.split("T");
        const recTimePart = recTimeRaw ? recTimeRaw.slice(0, 5) : "";

        setAdmissionForm((prev) => ({
            ...prev,
            recoveryRoom:
                fallbackPatient?.roomName ||
                fallbackPatient?.wardName ||
                prev.recoveryRoom ||
                "",
            recoveryBed:
                fallbackPatient?.bedNumber ||
                fallbackPatient?.recoveryBed ||
                fallbackPatient?.recoveryBedNo ||
                prev.recoveryBed ||
                "",
            receivedDate: recDatePart || prev.receivedDate || getCurrentDateValue(),
            receivedTime: recTimePart || prev.receivedTime || getCurrentTimeValue(),
            receivedBy: data.receivedBy || prev.receivedBy || getLoggedInUserName() || "-",
            handoverGivenBy:
                fallbackPatient?.handoverGivenBy || prev.handoverGivenBy || "",
            receivingRemarks: data.receivingRemarks ?? "",
            surgeonInstructions:
                data.surgeonInstructions && String(data.surgeonInstructions).trim()
                    ? data.surgeonInstructions
                    : prev.surgeonInstructions || "",
            anaesthetistInstructions:
                data.anaesthetistInstructions && String(data.anaesthetistInstructions).trim()
                    ? data.anaesthetistInstructions
                    : prev.anaesthetistInstructions || "",
        }));

        const bleedingCode = String(data.activeBleeding || "").trim().toUpperCase();
        const bleedingDisplay =
            bleedingCode === "Y"
                ? "Yes"
                : bleedingCode === "N"
                  ? "No"
                  : data.activeBleeding || "";

        const clearedByLabel = data.clearedBy ? String(data.clearedBy).trim() : "";
        const clearanceDt = data.clearanceDatetime || data.clearanceDateTime;

        setAssessment((prev) => ({
            ...prev,
            airwayStatus: data.airwayStatus || "",
            oxygenSupport: data.oxygenSupport || "",
            nauseaVomiting: data.nauseaVomiting || "",
            activeBleeding: bleedingDisplay,
            consciousness: data.consciousness || "",
            aldreteScore:
                data.aldreteScore !== null && data.aldreteScore !== undefined
                    ? String(data.aldreteScore)
                    : "",
            clearanceStatus: data.clearanceStatus || "",
            clearedByName: clearedByLabel,
            clearanceDateTime: clearanceDt
                ? formatDateTimeForDisplay(clearanceDt, "-")
                : formatDateTimeForDisplay(new Date(), "-"),
            assessmentRemarks: data.assessmentRemarks ?? "",
        }));
        setClearedBySearch(clearedByLabel);

        const nextStatus = normalizeRecoveryStatusCode(data.statusCode || data.status);
        if (nextStatus === "UNDER_RECOVERY" || nextStatus === "READY_FOR_TRANSFER") {
            setRecoveryStatus(nextStatus);
            setSavedRecoveryStatus((prev) =>
                prev === "PATIENT_TRANSFERRED" ? prev : nextStatus
            );
        }
    }, []);

    const fetchPostOperativeRecovery = useCallback(
        async (execId, fallbackPatient = null) => {
            const executionId = Number(execId) || 0;
            if (!executionId) return;

            try {
                const res = await getRequest(
                    `${POST_OPERATIVE_RECOVERY}?otSurgeryExecutionId=${executionId}`
                );
                if (res?.response && typeof res.response === "object") {
                    applyRecoveryResponse(res.response, fallbackPatient);
                    const loadedStatus = normalizeRecoveryStatusCode(
                        res.response.statusCode || res.response.status
                    );
                    const fallbackCode = normalizeRecoveryStatusCode(
                        fallbackPatient?.statusCode ?? fallbackPatient?.recoveryStatus
                    );
                    if (
                        loadedStatus &&
                        loadedStatus !== fallbackCode &&
                        fallbackCode !== "PATIENT_TRANSFERRED"
                    ) {
                        onRecoveryStatusLoadedRef.current?.(loadedStatus);
                    }
                }
            } catch (error) {
                if (error?.status !== 404) {
                    console.error("Error fetching post-operative recovery details:", error);
                }
            }
        },
        [applyRecoveryResponse]
    );

    useEffect(() => {
        if (!assessment.clearedByName || assessment.clearedById || clearedByOptions.length === 0) {
            return;
        }
        const matched = clearedByOptions.find(
            (doc) => doc.fullName.toLowerCase() === assessment.clearedByName.trim().toLowerCase()
        );
        if (matched) {
            setAssessment((prev) => ({ ...prev, clearedById: matched.userId }));
        }
    }, [clearedByOptions, assessment.clearedByName, assessment.clearedById]);

    useEffect(() => {
        setAdmissionForm(createInitialAdmissionForm(selectedPatient));
        setAssessment(createInitialAssessment());
        setClearedBySearch("");
        const code = normalizeRecoveryStatusCode(
            selectedPatient?.statusCode ?? selectedPatient?.recoveryStatus
        );
        setRecoveryStatus(
            code === "PATIENT_TRANSFERRED" ? "READY_FOR_TRANSFER" : code
        );
        setSavedRecoveryStatus(code);
        setFormErrors({});
        fetchVitalsList(selectedPatient?.otSurgeryExecutionId);
        fetchPostOperativeRecovery(selectedPatient?.otSurgeryExecutionId, selectedPatient);

        let isMounted = true;
        const otBookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
        if (otBookingId) {
            const fetchPrefillInstructions = async () => {
                const [anaesthesiaRes, detailRes] = await Promise.all([
                    getRequest(`${SURGERY_ANAESTHESIA}/${otBookingId}`).catch((err) => {
                        if (err?.status !== 404) {
                            console.error("Error fetching surgery anaesthesia instructions:", err);
                        }
                        return null;
                    }),
                    getRequest(`${SURGERY_DETAIL}/${otBookingId}`).catch((err) => {
                        if (err?.status !== 404) {
                            console.error("Error fetching surgery detail instructions:", err);
                        }
                        return null;
                    }),
                ]);

                if (!isMounted) return;

                const anaesthesiaNotes =
                    anaesthesiaRes?.response?.anaesthesia?.anaesthesiaNotes ?? "";
                const postOperativeInstructions =
                    detailRes?.response?.postOperativeInstructions ?? "";

                if (anaesthesiaNotes || postOperativeInstructions) {
                    setAdmissionForm((prev) => ({
                        ...prev,
                        surgeonInstructions:
                            String(prev.surgeonInstructions || "").trim()
                                ? prev.surgeonInstructions
                                : postOperativeInstructions,
                        anaesthetistInstructions:
                            String(prev.anaesthetistInstructions || "").trim()
                                ? prev.anaesthetistInstructions
                                : anaesthesiaNotes,
                    }));
                }
            };

            fetchPrefillInstructions();
        }

        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedPatient?.otBookingId, selectedPatient?.otSurgeryExecutionId, fetchVitalsList, fetchPostOperativeRecovery]);

    const validateRecoveryForm = () => {
        const errors = {};
        if (!String(admissionForm.recoveryRoom || "").trim()) {
            errors.recoveryRoom = "Recovery Room is required";
        }
        if (!String(admissionForm.recoveryBed || "").trim()) {
            errors.recoveryBed = "Recovery Bed is required";
        }
        if (!admissionForm.receivedDate) {
            errors.receivedDate = "Received Date is required";
        }
        if (!admissionForm.receivedTime) {
            errors.receivedTime = "Received Time is required";
        }
        if (!String(admissionForm.handoverGivenBy || "").trim()) {
            errors.handoverGivenBy = "Handover Given By is required";
        }
        if (!assessment.clearanceStatus) {
            errors.clearanceStatus = "Clearance Status is required";
        }
        if (!assessment.clearedById && !String(assessment.clearedByName || "").trim()) {
            errors.clearedBy = "Please select Authorized Doctor / Anaesthetist";
        }
        if (assessment.aldreteScore !== "") {
            const score = Number(assessment.aldreteScore);
            if (Number.isNaN(score) || score < 0 || score > 10) {
                errors.aldreteScore = "Aldrete Score must be between 0 and 10";
            }
        }
        if (!recoveryStatus) {
            errors.recoveryStatus = "Please select Recovery Status";
        }

        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            showPopup?.("Please fill all mandatory (*) fields and resolve validation errors.", "error");
            return false;
        }
        return true;
    };

    const handleSaveAssessment = async () => {
        if (isReadyForTransferLocked) {
            showPopup?.(
                "Patient is already marked Ready For Transfer. Post-Operative Recovery cannot be updated.",
                "warning"
            );
            return;
        }
        if (!validateRecoveryForm()) return;

        const inpatientId = Number(selectedPatient?.inpatientId) || 0;
        const otBookingId = Number(selectedPatient?.otBookingId || selectedPatient?.id) || 0;
        const otSurgeryExecutionId = Number(selectedPatient?.otSurgeryExecutionId) || 0;

        if (!inpatientId || !otBookingId || !otSurgeryExecutionId) {
            showPopup?.(
                "Valid Inpatient ID, OT Booking ID, and Surgery Execution ID are required.",
                "error"
            );
            return;
        }

        setSavingAssessment(true);
        try {
            const payload = {
                inpatientId,
                otBookingId,
                otSurgeryExecutionId,
                receivedDatetime: `${admissionForm.receivedDate}T${admissionForm.receivedTime}:00`,
                receivingRemarks: admissionForm.receivingRemarks
                    ? admissionForm.receivingRemarks.trim()
                    : null,
                airwayStatus: assessment.airwayStatus || null,
                oxygenSupport: assessment.oxygenSupport || null,
                nauseaVomiting: assessment.nauseaVomiting || null,
                activeBleeding:
                    assessment.activeBleeding === "Yes"
                        ? "Y"
                        : assessment.activeBleeding === "No"
                          ? "N"
                          : null,
                consciousness: assessment.consciousness || null,
                aldreteScore:
                    assessment.aldreteScore !== "" ? Number(assessment.aldreteScore) : null,
                clearanceStatus: assessment.clearanceStatus || null,
                clearedBy:
                    (assessment.clearedByName && assessment.clearedByName.trim()) ||
                    (clearedBySearch && clearedBySearch.trim()) ||
                    null,
                assessmentRemarks: assessment.assessmentRemarks
                    ? assessment.assessmentRemarks.trim()
                    : null,
                statusCode: recoveryStatus,
                surgeonInstructions: admissionForm.surgeonInstructions
                    ? admissionForm.surgeonInstructions.trim()
                    : null,
                anaesthetistInstructions: admissionForm.anaesthetistInstructions
                    ? admissionForm.anaesthetistInstructions.trim()
                    : null,
            };

            const res = await postRequest(POST_OPERATIVE_RECOVERY, payload);
            if (res?.status && res.status !== 200 && res.status !== 201) {
                throw new Error(res?.message || "Failed to save Post-Operative recovery details.");
            }
            if (res?.response && typeof res.response === "object") {
                applyRecoveryResponse(res.response, selectedPatient);
            } else {
                setAssessment((prev) => ({
                    ...prev,
                    clearanceDateTime: formatDateTimeForDisplay(new Date(), "-"),
                }));
            }
            const savedStatusCode =
                normalizeRecoveryStatusCode(res?.response?.statusCode || res?.response?.status) ||
                recoveryStatus;
            if (savedStatusCode) {
                setSavedRecoveryStatus(savedStatusCode);
            }
            onRecoverySaved?.(savedStatusCode);
            showPopup?.(
                res?.message || "Post-Operative recovery details saved successfully!",
                "success"
            );
        } catch (error) {
            console.error("Error saving post-operative recovery details:", error);
            showPopup?.(
                error?.message ||
                    error?.response?.message ||
                    "Failed to save Post-Operative recovery details. Please try again.",
                "error"
            );
        } finally {
            setSavingAssessment(false);
        }
    };

    const openAddObservationModal = () => {
        if (isReadyForTransferLocked) {
            showPopup?.(
                "Patient is already marked Ready For Transfer. Cannot add new observation.",
                "warning"
            );
            return;
        }
        setObservationModalMode("add");
        setObservationForm(createInitialObservationForm());
        setObservationErrors({});
        setAddObservation(true);
    };

    const openViewObservationModal = (item) => {
        const rawDt = item?.observationDatetime ? String(item.observationDatetime) : "";
        const [datePart = "", timePartRaw = ""] = rawDt.split("T");
        const timePart = timePartRaw ? timePartRaw.slice(0, 5) : "";

        setObservationModalMode("view");
        setObservationForm({
            observationDate: datePart,
            observationTime: timePart,
            recordedBy: item?.recordedBy || "-",
            bpSystolic: item?.bpSystolic !== null && item?.bpSystolic !== undefined ? String(item.bpSystolic) : "",
            bpDiastolic: item?.bpDiastolic !== null && item?.bpDiastolic !== undefined ? String(item.bpDiastolic) : "",
            pulse: item?.pulse !== null && item?.pulse !== undefined ? String(item.pulse) : "",
            respiration: item?.respiration !== null && item?.respiration !== undefined ? String(item.respiration) : "",
            spo2: item?.spo2 !== null && item?.spo2 !== undefined ? String(item.spo2) : "",
            temperature: item?.temperature !== null && item?.temperature !== undefined ? String(item.temperature) : "",
            painScore: item?.painScore !== null && item?.painScore !== undefined ? String(item.painScore) : "",
            consciousness: item?.consciousness || "",
            oxygenSupport: item?.oxygenSupport || "",
            notes: item?.notes || "",
        });
        setObservationErrors({});
        setAddObservation(true);
    };

    const handleObservationChange = (field, rawValue) => {
        let value = rawValue;
        if (["bpSystolic", "bpDiastolic", "pulse", "respiration", "painScore"].includes(field)) {
            if (value !== "" && !/^\d{0,3}$/.test(value)) return;
        } else if (["temperature", "spo2"].includes(field)) {
            if (value !== "" && !/^\d{0,3}(\.\d{0,2})?$/.test(value)) return;
        }

        setObservationForm((prev) => ({ ...prev, [field]: value }));
        if (observationErrors[field] || ((field === "bpSystolic" || field === "bpDiastolic") && observationErrors.bpSystolic)) {
            setObservationErrors((prev) => {
                const next = { ...prev, [field]: "" };
                if (field === "bpSystolic" || field === "bpDiastolic") {
                    next.bpSystolic = "";
                    next.bpDiastolic = "";
                }
                return next;
            });
        }
    };

    const validateObservationForm = () => {
        const errors = {};
        if (!observationForm.observationDate) {
            errors.observationDate = "Observation Date is required";
        }
        if (!observationForm.observationTime) {
            errors.observationTime = "Observation Time is required";
        }

        const hasSys = observationForm.bpSystolic !== "";
        const hasDia = observationForm.bpDiastolic !== "";
        if (hasSys && !hasDia) {
            errors.bpDiastolic = "Diastolic BP is required with Systolic BP";
        }
        if (hasDia && !hasSys) {
            errors.bpSystolic = "Systolic BP is required with Diastolic BP";
        }
        if (hasSys) {
            const sys = Number(observationForm.bpSystolic);
            if (Number.isNaN(sys) || sys < 40 || sys > 300) {
                errors.bpSystolic = "Systolic BP must be between 40 and 300";
            }
        }
        if (hasDia) {
            const dia = Number(observationForm.bpDiastolic);
            if (Number.isNaN(dia) || dia < 20 || dia > 200) {
                errors.bpDiastolic = "Diastolic BP must be between 20 and 200";
            }
        }
        if (hasSys && hasDia && !errors.bpSystolic && !errors.bpDiastolic) {
            if (Number(observationForm.bpSystolic) <= Number(observationForm.bpDiastolic)) {
                errors.bpSystolic = "Systolic BP must be greater than Diastolic BP";
            }
        }

        if (observationForm.pulse !== "") {
            const pulse = Number(observationForm.pulse);
            if (Number.isNaN(pulse) || pulse < 20 || pulse > 250) {
                errors.pulse = "Pulse must be between 20 and 250 bpm";
            }
        }
        if (observationForm.respiration !== "") {
            const rr = Number(observationForm.respiration);
            if (Number.isNaN(rr) || rr < 5 || rr > 80) {
                errors.respiration = "Respiratory Rate must be between 5 and 80";
            }
        }
        if (observationForm.spo2 !== "") {
            const spo2 = Number(observationForm.spo2);
            if (Number.isNaN(spo2) || spo2 < 0 || spo2 > 100) {
                errors.spo2 = "SpO2 must be between 0 and 100%";
            }
        }
        if (observationForm.temperature !== "") {
            const temp = Number(observationForm.temperature);
            if (Number.isNaN(temp) || temp < 85 || temp > 115) {
                errors.temperature = "Temperature must be between 85 and 115 °F";
            }
        }
        if (observationForm.painScore !== "") {
            const pain = Number(observationForm.painScore);
            if (Number.isNaN(pain) || pain < 0 || pain > 10) {
                errors.painScore = "Pain Score must be between 0 and 10";
            }
        }

        const hasAnyObservationData = [
            "bpSystolic",
            "bpDiastolic",
            "pulse",
            "respiration",
            "spo2",
            "temperature",
            "painScore",
            "consciousness",
            "oxygenSupport",
            "notes",
        ].some((k) => String(observationForm[k] || "").trim() !== "");

        setObservationErrors(errors);
        if (Object.keys(errors).length > 0) {
            showPopup?.("Please correct the highlighted validation errors.", "error");
            return false;
        }
        if (!hasAnyObservationData) {
            showPopup?.("Please enter at least one vital sign or observation detail.", "warning");
            return false;
        }
        return true;
    };

    const handleSaveObservation = async () => {
        if (!validateObservationForm()) return;

        const inpatientId = Number(selectedPatient?.inpatientId) || 0;
        const otSurgeryExecutionId = Number(selectedPatient?.otSurgeryExecutionId) || 0;
        if (!inpatientId || !otSurgeryExecutionId) {
            showPopup?.("Valid Inpatient ID and OT Surgery Execution ID are required.", "error");
            return;
        }

        setSavingObservation(true);
        try {
            const payload = {
                inpatientId,
                otSurgeryExecutionId,
                observationDatetime: `${observationForm.observationDate}T${observationForm.observationTime}:00`,
                temperature:
                    observationForm.temperature !== "" ? Number(observationForm.temperature) : null,
                pulse: observationForm.pulse !== "" ? Number(observationForm.pulse) : null,
                bpSystolic:
                    observationForm.bpSystolic !== "" ? Number(observationForm.bpSystolic) : null,
                bpDiastolic:
                    observationForm.bpDiastolic !== "" ? Number(observationForm.bpDiastolic) : null,
                respiration:
                    observationForm.respiration !== "" ? Number(observationForm.respiration) : null,
                spo2: observationForm.spo2 !== "" ? Number(observationForm.spo2) : null,
                painScore:
                    observationForm.painScore !== "" ? Number(observationForm.painScore) : null,
                consciousness: observationForm.consciousness || null,
                oxygenSupport: observationForm.oxygenSupport || null,
                notes: observationForm.notes ? observationForm.notes.trim() : null,
            };

            const res = await postRequest(POST_RECOVERY_VITALS, payload);
            showPopup?.(res?.message || "Recovery observation saved successfully!", "success");
            setAddObservation(false);
            fetchVitalsList(otSurgeryExecutionId);
        } catch (error) {
            console.error("Error saving recovery observation:", error);
            showPopup?.(
                error?.message ||
                error?.response?.message ||
                "Failed to save recovery observation. Please try again.",
                "error"
            );
        } finally {
            setSavingObservation(false);
        }
    };
    const currentRecoveryStatusDisplay = getRecoveryStatusDisplay(
        selectedPatientStatus === "PATIENT_TRANSFERRED"
            ? "PATIENT_TRANSFERRED"
            : savedRecoveryStatus ||
                  selectedPatient?.statusCode ||
                  selectedPatient?.recoveryStatus,
        selectedPatientStatus === "PATIENT_TRANSFERRED"
            ? selectedPatient?.statusName
            : ""
    );

    return (
        <>
            <div className="card mb-4">
                <div className="card-body py-2 px-3 d-flex justify-content-between align-items-center">
                    <span className="text-muted fw-medium">Recovery Status</span>
                    <span className="fw-bold" style={{ color: currentRecoveryStatusDisplay.color }}>
                        {currentRecoveryStatusDisplay.label}
                    </span>
                </div>
            </div>

            {isReadyForTransferLocked && (
                <div className="alert alert-info d-flex align-items-center mb-3 py-2 px-3" role="alert">
                    <i className="fa fa-lock me-2"></i>
                    <div>
                        <strong>Ready For Transfer:</strong> Post-Operative Recovery is finalized for transfer. Details and recovery status cannot be modified.
                    </div>
                </div>
            )}

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Room Admission</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Room <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className={`form-control ${formErrors.recoveryRoom ? "is-invalid" : ""}`}
                                placeholder="Enter recovery room"
                                value={admissionForm.recoveryRoom}
                                readOnly
                            />
                            {formErrors.recoveryRoom && (
                                <div className="invalid-feedback">{formErrors.recoveryRoom}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Bed <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className={`form-control ${formErrors.recoveryBed ? "is-invalid" : ""}`}
                                placeholder="Enter recovery bed"
                                value={admissionForm.recoveryBed}
                                readOnly
                            />
                            {formErrors.recoveryBed && (
                                <div className="invalid-feedback">{formErrors.recoveryBed}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Date <span className="text-danger">*</span></label>
                            <input
                                type="date"
                                className={`form-control ${formErrors.receivedDate ? "is-invalid" : ""}`}
                                value={admissionForm.receivedDate}
                                onChange={(e) => handleAdmissionChange("receivedDate", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            />
                            {formErrors.receivedDate && (
                                <div className="invalid-feedback">{formErrors.receivedDate}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Time <span className="text-danger">*</span></label>
                            <input
                                type="time"
                                className={`form-control ${formErrors.receivedTime ? "is-invalid" : ""}`}
                                value={admissionForm.receivedTime}
                                onChange={(e) => handleAdmissionChange("receivedTime", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            />
                            {formErrors.receivedTime && (
                                <div className="invalid-feedback">{formErrors.receivedTime}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received By</label>
                            <input
                                type="text"
                                className="form-control"
                                value={admissionForm.receivedBy}
                                readOnly
                            />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Handover Given By <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className={`form-control ${formErrors.handoverGivenBy ? "is-invalid" : ""}`}
                                placeholder="Enter handover given by"
                                value={admissionForm.handoverGivenBy}
                                readOnly
                            />
                            {formErrors.handoverGivenBy && (
                                <div className="invalid-feedback">{formErrors.handoverGivenBy}</div>
                            )}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Receiving Remarks</label>
                            <textarea
                                className="form-control"
                                placeholder="Enter patient condition at the time of receiving"
                                value={admissionForm.receivingRemarks}
                                onChange={(e) => handleAdmissionChange("receivingRemarks", e.target.value)}
                                readOnly={isReadyForTransferLocked}
                                disabled={savingAssessment}
                            ></textarea>
                        </div>

                    </div>
                </div>

            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Post-Operative Instructions</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-2">
                        <div className="col-md-6">
                            <label className="form-label">Surgeon Instructions</label>
                            <textarea
                                className="form-control"
                                placeholder="Monitor vitals, surgical site and dressing. Follow prescribed medication orders."
                                value={admissionForm.surgeonInstructions}
                                onChange={(e) => handleAdmissionChange("surgeonInstructions", e.target.value)}
                                readOnly={isReadyForTransferLocked}
                                disabled={savingAssessment}
                            ></textarea>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Anaesthetist Instructions</label>
                            <textarea
                                className="form-control"
                                placeholder="Monitor oxygen saturation, respiratory status and level of consciousness."
                                value={admissionForm.anaesthetistInstructions}
                                onChange={(e) => handleAdmissionChange("anaesthetistInstructions", e.target.value)}
                                readOnly={isReadyForTransferLocked}
                                disabled={savingAssessment}
                            ></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Observations</h4>
                    <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={openAddObservationModal}
                        disabled={isReadyForTransferLocked || savingAssessment}
                    >
                        + Add Observation
                    </button>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-bordered table-sm align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Time</th>
                                    <th>BP</th>
                                    <th className="text-center">Pulse</th>
                                    <th className="text-center">RR</th>
                                    <th className="text-center">SpO2</th>
                                    <th className="text-center">Temp °F</th>
                                    <th className="text-center">Pain Score</th>
                                    <th>Consciousness</th>
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loadingVitals ? (
                                    <tr>
                                        <td colSpan="9" className="text-center py-3 text-muted">
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            ></span>
                                            Loading recovery observations...
                                        </td>
                                    </tr>
                                ) : vitalsList.length > 0 ? (
                                    vitalsList.map((item, idx) => {
                                        const bpDisplay =
                                            item.bpSystolic !== null &&
                                                item.bpSystolic !== undefined &&
                                                item.bpDiastolic !== null &&
                                                item.bpDiastolic !== undefined
                                                ? `${item.bpSystolic}/${item.bpDiastolic}`
                                                : "-";

                                        return (
                                            <tr
                                                key={item.ipVitalsId ?? idx}
                                                onClick={() => openViewObservationModal(item)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <td>{formatDateTimeForDisplay(item.observationDatetime, "-")}</td>
                                                <td>{bpDisplay}</td>
                                                <td className="text-center">{item.pulse ?? "-"}</td>
                                                <td className="text-center">{item.respiration ?? "-"}</td>
                                                <td className="text-center">
                                                    {item.spo2 !== null && item.spo2 !== undefined
                                                        ? `${item.spo2}%`
                                                        : "-"}
                                                </td>
                                                <td className="text-center">{item.temperature ?? "-"}</td>
                                                <td className="text-center">
                                                    {item.painScore !== null && item.painScore !== undefined
                                                        ? item.painScore
                                                        : "-"}
                                                </td>
                                                <td>{item.consciousness || "-"}</td>
                                                <td className="text-center">
                                                    <div className="btnCenter">
                                                        <button
                                                            type="button"
                                                            className="btn-view"
                                                            title="View"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openViewObservationModal(item);
                                                            }}
                                                        >
                                                            <i className="fa fa-eye"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="9" className="text-center py-3 text-muted">
                                            No recovery observations recorded.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>


            <div className="card mb-3">
                <div className="subTitle mb-0">
                    <h4>Recovery Assessment & Clearance</h4>
                </div>
                <div className="card-body">

                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Airway Status</label>
                            <select
                                className="form-select"
                                value={assessment.airwayStatus}
                                onChange={(e) => handleAssessmentChange("airwayStatus", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {AIRWAY_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Oxygen Support</label>
                            <select
                                className="form-select"
                                value={assessment.oxygenSupport}
                                onChange={(e) => handleAssessmentChange("oxygenSupport", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {OXYGEN_SUPPORT_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Nausea / Vomiting</label>
                            <select
                                className="form-select"
                                value={assessment.nauseaVomiting}
                                onChange={(e) => handleAssessmentChange("nauseaVomiting", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {NAUSEA_VOMITING_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Active Bleeding</label>
                            <select
                                className="form-select"
                                value={assessment.activeBleeding}
                                onChange={(e) => handleAssessmentChange("activeBleeding", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {ACTIVE_BLEEDING_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Consciousness</label>
                            <select
                                className="form-select"
                                value={assessment.consciousness}
                                onChange={(e) => handleAssessmentChange("consciousness", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {CONSCIOUSNESS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Aldrete Score (0-10)</label>
                            <input
                                type="number"
                                className={`form-control ${formErrors.aldreteScore ? "is-invalid" : ""}`}
                                min={0}
                                max={10}
                                step={1}
                                placeholder="0 - 10"
                                value={assessment.aldreteScore}
                                onChange={(e) => handleAldreteScoreChange(e.target.value)}
                                readOnly={isReadyForTransferLocked}
                                disabled={savingAssessment}
                            />
                            {formErrors.aldreteScore && (
                                <div className="invalid-feedback">{formErrors.aldreteScore}</div>
                            )}
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Status <span className="text-danger">*</span></label>
                            <select
                                className={`form-select ${formErrors.clearanceStatus ? "is-invalid" : ""}`}
                                value={assessment.clearanceStatus}
                                onChange={(e) => handleAssessmentChange("clearanceStatus", e.target.value)}
                                disabled={isReadyForTransferLocked || savingAssessment}
                            >
                                <option value="">Select</option>
                                {CLEARANCE_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                            {formErrors.clearanceStatus && (
                                <div className="invalid-feedback">{formErrors.clearanceStatus}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3" ref={clearedByWrapperRef}>
                            <label className="form-label">Cleared By <span className="text-danger">*</span></label>
                            <div className="position-relative">
                                <input
                                    type="text"
                                    className={`form-control ${formErrors.clearedBy ? "is-invalid" : ""}`}
                                    placeholder={loadingClearedBy ? "Loading doctors..." : "Search Authorized Doctor / Anaesthetist"}
                                    value={clearedBySearch}
                                    onFocus={() => !isReadyForTransferLocked && setShowClearedByDropdown(true)}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setClearedBySearch(val);
                                        setShowClearedByDropdown(true);
                                        if (assessment.clearedById) {
                                            setAssessment((prev) => ({
                                                ...prev,
                                                clearedById: null,
                                                clearedByName: "",
                                            }));
                                        }
                                        if (formErrors.clearedBy) {
                                            setFormErrors((prev) => ({ ...prev, clearedBy: "" }));
                                        }
                                    }}
                                    readOnly={isReadyForTransferLocked}
                                    disabled={savingAssessment}
                                    autoComplete="off"
                                />
                                {formErrors.clearedBy && (
                                    <div className="invalid-feedback d-block">{formErrors.clearedBy}</div>
                                )}
                                {clearedBySearch && !isReadyForTransferLocked && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-link position-absolute top-50 end-0 translate-middle-y text-muted text-decoration-none px-2"
                                        title="Clear"
                                        onClick={() => {
                                            setClearedBySearch("");
                                            setAssessment((prev) => ({
                                                ...prev,
                                                clearedById: null,
                                                clearedByName: "",
                                            }));
                                            setShowClearedByDropdown(false);
                                        }}
                                    >
                                        <i className="fa fa-times"></i>
                                    </button>
                                )}
                                {showClearedByDropdown && (
                                    <ul
                                        className="dropdown-menu show w-100 shadow-sm"
                                        style={{ maxHeight: "220px", overflowY: "auto", zIndex: 1055 }}
                                    >
                                        {loadingClearedBy ? (
                                            <li className="dropdown-item text-muted small">Loading...</li>
                                        ) : filteredClearedByOptions.length > 0 ? (
                                            filteredClearedByOptions.map((doc) => (
                                                <li key={doc.userId}>
                                                    <button
                                                        type="button"
                                                        className={`dropdown-item ${String(assessment.clearedById) === String(doc.userId) ? "active" : ""}`}
                                                        onClick={() => handleSelectClearedBy(doc)}
                                                    >
                                                        <div>{doc.fullName}</div>
                                                        {doc.designation && (
                                                            <small className={String(assessment.clearedById) === String(doc.userId) ? "text-white-50" : "text-muted"}>
                                                                {doc.designation}
                                                            </small>
                                                        )}
                                                    </button>
                                                </li>
                                            ))
                                        ) : (
                                            <li className="dropdown-item text-muted small">
                                                No Authorized Doctor / Anaesthetist found
                                            </li>
                                        )}
                                    </ul>
                                )}
                            </div>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Date & Time</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="System Generated"
                                value={assessment.clearanceDateTime}
                                readOnly
                            />
                        </div>

                        <div className="col-md-9">
                            <label className="form-label">Assessment Remarks</label>
                            <textarea
                                className="form-control"
                                placeholder="Enter recovery assessment remarks"
                                value={assessment.assessmentRemarks}
                                onChange={(e) => handleAssessmentChange("assessmentRemarks", e.target.value)}
                                readOnly={isReadyForTransferLocked}
                                disabled={savingAssessment}
                            ></textarea>
                        </div>
                    </div>

                </div>
            </div>

            <div className="card mb-3">
                <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <label className="form-label fw-bold mb-0">
                            Recovery Status <span className="text-danger">*</span>
                        </label>
                        {formErrors.recoveryStatus && (
                            <div className="invalid-feedback d-block">{formErrors.recoveryStatus}</div>
                        )}
                    </div>
                    <div className="d-flex gap-2" role="group" aria-label="Recovery Status Selection">
                        {RECOVERY_STATUS_OPTIONS.map((opt) => {
                            const isSelected = recoveryStatus === opt.value;
                            const btnClass = isSelected
                                ? opt.value === "READY_FOR_TRANSFER"
                                    ? "btn-success"
                                    : "btn-primary"
                                : opt.value === "READY_FOR_TRANSFER"
                                    ? "btn-outline-success"
                                    : "btn-outline-primary";
                            return (
                                <div key={opt.value}>
                                    <input
                                        type="radio"
                                        className="btn-check"
                                        name="recoveryStatusRadio"
                                        id={`recoveryStatus_${opt.value}`}
                                        value={opt.value}
                                        autoComplete="off"
                                        checked={isSelected}
                                        disabled={isReadyForTransferLocked || savingAssessment}
                                        onChange={() => {
                                            if (isReadyForTransferLocked) return;
                                            setRecoveryStatus(opt.value);
                                            if (formErrors.recoveryStatus) {
                                                setFormErrors((prev) => ({ ...prev, recoveryStatus: "" }));
                                            }
                                        }}
                                    />
                                    <label
                                        className={`btn ${btnClass}`}
                                        htmlFor={`recoveryStatus_${opt.value}`}
                                    >
                                        {opt.label}
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
                <button
                    type="button"
                    className="btn btnOutline"
                    onClick={() => setOperativeRecovery(false)}
                    disabled={savingAssessment}
                >
                    <i className="icofont-arrow-left"></i> <span>Back to List</span>
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveAssessment}
                    disabled={savingAssessment || isReadyForTransferLocked}
                    title={
                        isReadyForTransferLocked
                            ? "Patient is marked Ready For Transfer. Post-Operative Recovery cannot be updated."
                            : ""
                    }
                >
                    {savingAssessment ? (
                        <>
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                            ></span>
                            Saving...
                        </>
                    ) : (
                        "Save Observation"
                    )}
                </button>
            </div>


            {/* ============================= */}
            {/* Add / View Observation Modal */}
            {addObservation && (() => {
                const isViewMode = observationModalMode === "view";
                return (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h4 className="modal-title">
                                        {isViewMode ? "View Recovery Observation" : "Add Recovery Observation"}
                                    </h4>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => !savingObservation && setAddObservation(false)}
                                        disabled={savingObservation}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <div className="row mb-2">
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Observation Date <span className="text-danger">*</span></label>
                                            <input
                                                type="date"
                                                className={`form-control ${observationErrors.observationDate ? "is-invalid" : ""}`}
                                                value={observationForm.observationDate}
                                                onChange={(e) => handleObservationChange("observationDate", e.target.value)}
                                                disabled={isViewMode || savingObservation}
                                            />
                                            {observationErrors.observationDate && (
                                                <div className="invalid-feedback">{observationErrors.observationDate}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Observation Time <span className="text-danger">*</span></label>
                                            <input
                                                type="time"
                                                className={`form-control ${observationErrors.observationTime ? "is-invalid" : ""}`}
                                                value={observationForm.observationTime}
                                                onChange={(e) => handleObservationChange("observationTime", e.target.value)}
                                                disabled={isViewMode || savingObservation}
                                            />
                                            {observationErrors.observationTime && (
                                                <div className="invalid-feedback">{observationErrors.observationTime}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Recorded By</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={observationForm.recordedBy}
                                                readOnly
                                            />
                                        </div>

                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Systolic BP (mmHg)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.bpSystolic ? "is-invalid" : ""}`}
                                                placeholder="120"
                                                value={observationForm.bpSystolic}
                                                onChange={(e) => handleObservationChange("bpSystolic", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.bpSystolic && (
                                                <div className="invalid-feedback">{observationErrors.bpSystolic}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Diastolic BP (mmHg)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.bpDiastolic ? "is-invalid" : ""}`}
                                                placeholder="80"
                                                value={observationForm.bpDiastolic}
                                                onChange={(e) => handleObservationChange("bpDiastolic", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.bpDiastolic && (
                                                <div className="invalid-feedback">{observationErrors.bpDiastolic}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Pulse (bpm)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.pulse ? "is-invalid" : ""}`}
                                                placeholder="82"
                                                value={observationForm.pulse}
                                                onChange={(e) => handleObservationChange("pulse", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.pulse && (
                                                <div className="invalid-feedback">{observationErrors.pulse}</div>
                                            )}
                                        </div>

                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Respiratory Rate (/min)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.respiration ? "is-invalid" : ""}`}
                                                placeholder="18"
                                                value={observationForm.respiration}
                                                onChange={(e) => handleObservationChange("respiration", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.respiration && (
                                                <div className="invalid-feedback">{observationErrors.respiration}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">SpO2 (%)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.spo2 ? "is-invalid" : ""}`}
                                                placeholder="98"
                                                value={observationForm.spo2}
                                                onChange={(e) => handleObservationChange("spo2", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.spo2 && (
                                                <div className="invalid-feedback">{observationErrors.spo2}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Temperature ("F)</label>
                                            <input
                                                type="text"
                                                className={`form-control ${observationErrors.temperature ? "is-invalid" : ""}`}
                                                placeholder="98.6"
                                                value={observationForm.temperature}
                                                onChange={(e) => handleObservationChange("temperature", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            />
                                            {observationErrors.temperature && (
                                                <div className="invalid-feedback">{observationErrors.temperature}</div>
                                            )}
                                        </div>

                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Pain Score (0-10)</label>
                                            <select
                                                className={`form-select ${observationErrors.painScore ? "is-invalid" : ""}`}
                                                value={observationForm.painScore}
                                                onChange={(e) => handleObservationChange("painScore", e.target.value)}
                                                disabled={isViewMode || savingObservation}
                                            >
                                                <option value="">Select</option>
                                                {PAIN_SCORE_OPTIONS.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {observationErrors.painScore && (
                                                <div className="invalid-feedback">{observationErrors.painScore}</div>
                                            )}
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Consciousness</label>
                                            <select
                                                className="form-select"
                                                value={observationForm.consciousness}
                                                onChange={(e) =>
                                                    handleObservationChange("consciousness", e.target.value)
                                                }
                                                disabled={isViewMode || savingObservation}
                                            >
                                                <option value="">Select</option>
                                                {CONSCIOUSNESS_OPTIONS.map((opt) => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label">Oxygen Support</label>
                                            <select
                                                className="form-select"
                                                value={observationForm.oxygenSupport}
                                                onChange={(e) =>
                                                    handleObservationChange("oxygenSupport", e.target.value)
                                                }
                                                disabled={isViewMode || savingObservation}
                                            >
                                                <option value="">Select</option>
                                                {OXYGEN_SUPPORT_OPTIONS.map((opt) => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-12">
                                            <label className="form-label">Observation Remarks / Interventions</label>
                                            <textarea
                                                className="form-control"
                                                placeholder="Enter observation remarks and clinical interventions"
                                                value={observationForm.notes}
                                                onChange={(e) => handleObservationChange("notes", e.target.value)}
                                                readOnly={isViewMode}
                                                disabled={savingObservation}
                                            ></textarea>
                                        </div>

                                    </div>
                                </div>
                                <div className="modal-footer justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setAddObservation(false)}
                                        disabled={savingObservation}
                                    >
                                        {isViewMode ? "Close" : "Cancel"}
                                    </button>
                                    {!isViewMode && (
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={handleSaveObservation}
                                            disabled={savingObservation}
                                        >
                                            {savingObservation ? (
                                                <>
                                                    <span
                                                        className="spinner-border spinner-border-sm me-2"
                                                        role="status"
                                                        aria-hidden="true"
                                                    ></span>
                                                    Saving...
                                                </>
                                            ) : (
                                                "Save Observation"
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

        </>
    )
}

export default PostOperativeRecoveryTab;