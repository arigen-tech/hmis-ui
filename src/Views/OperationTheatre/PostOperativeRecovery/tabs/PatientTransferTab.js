
import { useEffect, useRef, useState } from "react";
import { getActiveStorage, getRequest, postRequest } from "../../../../service/apiService";
import {
    GET_BED_DETAILS_BY_WARD,
    MAS_BED,
    MAS_WARDS_GET_BY_ID,
    MAS_WARD_GET_ALL_ACTIVE,
    POST_RECOVERY_PATIENT_TRANSFER,
} from "../../../../config/apiConfig";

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

const TRANSFER_DESTINATION_OPTIONS = [
    { value: "ANOTHER_WARD", label: "Another Ward" },
    { value: "ICU", label: "ICU" },
];

const TRANSFER_MODE_OPTIONS = ["Stretcher", "Wheelchair", "Hospital Bed"];

const createInitialTransferForm = () => ({
    destinationWardId: "",
    destinationBedId: "",
    transferDate: getCurrentDateValue(),
    transferTime: getCurrentTimeValue(),
    transferredBy: getLoggedInUserName() || "-",
    accompaniedBy: "",
    transferMode: "Stretcher",
    reasonForTransfer: "",
    handoverRemarks: "",
});

const PatientTransferTab = ({
    isTransferEnabled = true,
    onTransferSuccess,
    recoveryStatusBadge = null,
    selectedPatient = null,
    setOperativeRecovery,
    showPopup,
}) => {
    const [transferType, setTransferType] = useState("ANOTHER_WARD");
    const [wards, setWards] = useState([]);
    const [loadingWards, setLoadingWards] = useState(false);
    const [beds, setBeds] = useState([]);
    const [loadingBeds, setLoadingBeds] = useState(false);
    const [savedTransferStatus, setSavedTransferStatus] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const [transferForm, setTransferForm] = useState(createInitialTransferForm);
    const destinationBedIdRef = useRef(transferForm.destinationBedId);
    destinationBedIdRef.current = transferForm.destinationBedId;

    const selectedPatientStatusCode = String(
        selectedPatient?.statusCode ?? selectedPatient?.recoveryStatus ?? ""
    )
        .trim()
        .toUpperCase();
    const isTransferCompleted =
        String(savedTransferStatus || "").trim().toUpperCase() === "C" ||
        selectedPatientStatusCode === "PATIENT_TRANSFERRED" ||
        selectedPatientStatusCode === "TRANSFERRED" ||
        selectedPatientStatusCode === "T";
    const isFormLocked = submitting || isTransferCompleted;

    useEffect(() => {
        let isMounted = true;
        const executionId = Number(selectedPatient?.otSurgeryExecutionId) || 0;

        setTransferType("ANOTHER_WARD");
        setSavedTransferStatus("");
        setFormErrors({});
        setTransferForm(createInitialTransferForm());

        if (!executionId) {
            return () => {
                isMounted = false;
            };
        }

        const fetchExistingTransfer = async () => {
            try {
                const res = await getRequest(
                    `${POST_RECOVERY_PATIENT_TRANSFER}?otSurgeryExecutionId=${executionId}`
                );
                const data = res?.response;
                if (!isMounted || !data || typeof data !== "object") return;

                let detectedType = "ANOTHER_WARD";
                if (data.toWardId) {
                    try {
                        const icuRes = await getRequest(
                            `${MAS_WARDS_GET_BY_ID}/status/Y?categoryName=ICU`
                        );
                        const icuList = Array.isArray(icuRes?.response)
                            ? icuRes.response
                            : Array.isArray(icuRes?.response?.content)
                              ? icuRes.response.content
                              : [];
                        if (
                            icuList.some(
                                (w) => String(w?.wardId) === String(data.toWardId)
                            )
                        ) {
                            detectedType = "ICU";
                        }
                    } catch (icuErr) {
                        console.error("Error checking ICU wards:", icuErr);
                    }
                }

                if (!isMounted) return;

                const rawDt = data.transferDatetime ? String(data.transferDatetime) : "";
                const [datePart = "", timePartRaw = ""] = rawDt.split("T");
                const timePart = timePartRaw ? timePartRaw.slice(0, 5) : "";

                setTransferType(detectedType);
                setSavedTransferStatus(
                    String(data.transferStatus || "").trim().toUpperCase()
                );
                setTransferForm({
                    destinationWardId: data.toWardId ? String(data.toWardId) : "",
                    destinationBedId: data.toBedId ? String(data.toBedId) : "",
                    transferDate: datePart || getCurrentDateValue(),
                    transferTime: timePart || getCurrentTimeValue(),
                    transferredBy: data.transferredBy || getLoggedInUserName() || "-",
                    accompaniedBy: data.accompaniedBy || "",
                    transferMode: data.transferMode || "Stretcher",
                    reasonForTransfer: data.reasonForTransfer ?? "",
                    handoverRemarks: data.transferRemarks ?? "",
                });
            } catch (error) {
                if (error?.status !== 404) {
                    console.error("Error fetching patient transfer details:", error);
                }
            }
        };

        fetchExistingTransfer();
        return () => {
            isMounted = false;
        };
    }, [selectedPatient?.otSurgeryExecutionId]);

    useEffect(() => {
        let isMounted = true;
        const fetchWards = async () => {
            setLoadingWards(true);
            setWards([]);
            try {
                const endpoint =
                    transferType === "ICU"
                        ? `${MAS_WARDS_GET_BY_ID}/status/Y?categoryName=ICU`
                        : MAS_WARD_GET_ALL_ACTIVE;
                const res = await getRequest(endpoint);
                const list = Array.isArray(res?.response)
                    ? res.response
                    : Array.isArray(res?.response?.content)
                      ? res.response.content
                      : [];
                const activeWards = list.filter(
                    (w) => !w.status || String(w.status).trim().toUpperCase() === "Y"
                );
                if (isMounted) {
                    setWards(activeWards);
                }
            } catch (error) {
                console.error("Error fetching destination wards:", error);
                if (isMounted) {
                    setWards([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingWards(false);
                }
            }
        };

        fetchWards();
        return () => {
            isMounted = false;
        };
    }, [transferType]);

    useEffect(() => {
        let isMounted = true;
        const fetchBeds = async () => {
            if (!transferForm.destinationWardId) {
                setBeds([]);
                return;
            }
            setLoadingBeds(true);
            try {
                const res = await getRequest(
                    `${GET_BED_DETAILS_BY_WARD}/${transferForm.destinationWardId}`
                );
                const list = Array.isArray(res?.response)
                    ? res.response
                    : Array.isArray(res)
                      ? res
                      : [];
                let mergedList = list;
                const savedBedId = destinationBedIdRef.current;
                if (
                    savedBedId &&
                    !list.some((b) => String(b?.bedId) === String(savedBedId))
                ) {
                    let fallbackBedNo = `Bed #${savedBedId}`;
                    try {
                        const allBedsRes = await getRequest(`${MAS_BED}/getAll/0`);
                        const allBeds = Array.isArray(allBedsRes?.response)
                            ? allBedsRes.response
                            : [];
                        const matched = allBeds.find(
                            (b) => String(b?.bedId) === String(savedBedId)
                        );
                        if (matched?.bedNumber) {
                            fallbackBedNo = matched.bedNumber;
                        }
                    } catch (bedLookupErr) {
                        console.error("Error resolving allocated bed name:", bedLookupErr);
                    }
                    mergedList = [
                        { bedId: Number(savedBedId) || savedBedId, bedNo: fallbackBedNo },
                        ...list,
                    ];
                }
                if (isMounted) {
                    setBeds(mergedList);
                }
            } catch (error) {
                console.error("Error fetching destination ward beds:", error);
                if (isMounted) {
                    setBeds([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingBeds(false);
                }
            }
        };

        fetchBeds();
        return () => {
            isMounted = false;
        };
    }, [transferForm.destinationWardId]);

    const handleTransferTypeChange = (nextType) => {
        setTransferType(nextType);
        setBeds([]);
        setTransferForm((prev) => ({
            ...prev,
            destinationWardId: "",
            destinationBedId: "",
        }));
        setFormErrors((prev) => ({
            ...prev,
            destinationWardId: "",
            destinationBedId: "",
        }));
    };

    const handleFormChange = (field, value) => {
        setTransferForm((prev) => ({
            ...prev,
            [field]: value,
            ...(field === "destinationWardId" ? { destinationBedId: "" } : {}),
        }));
        setFormErrors((prev) => ({
            ...prev,
            [field]: "",
            ...(field === "destinationWardId" ? { destinationBedId: "" } : {}),
        }));
    };

    const validateTransferForm = () => {
        const errors = {};
        if (!transferForm.destinationWardId) {
            errors.destinationWardId = "Destination Ward is required";
        }
        if (!transferForm.destinationBedId) {
            errors.destinationBedId = "Destination Bed is required";
        }
        if (!transferForm.transferDate) {
            errors.transferDate = "Transfer Date is required";
        }
        if (!transferForm.transferTime) {
            errors.transferTime = "Transfer Time is required";
        }
        if (!String(transferForm.accompaniedBy || "").trim()) {
            errors.accompaniedBy = "Accompanied By is required";
        }

        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            showPopup?.("Please fill all mandatory (*) fields.", "error");
            return false;
        }
        return true;
    };

    const handleConfirmTransfer = async () => {
        if (isTransferCompleted) {
            showPopup?.("Patient transfer is already completed.", "warning");
            return;
        }
        if (!isTransferEnabled) {
            showPopup?.(
                "Patient must be marked Ready For Transfer before confirming transfer.",
                "warning"
            );
            return;
        }
        if (!validateTransferForm()) return;

        const otSurgeryExecutionId = Number(selectedPatient?.otSurgeryExecutionId) || 0;
        if (!otSurgeryExecutionId) {
            showPopup?.("Valid Surgery Execution ID is required.", "error");
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                otSurgeryExecutionId,
                toWardId: Number(transferForm.destinationWardId),
                toBedId: Number(transferForm.destinationBedId),
                transferDatetime: `${transferForm.transferDate}T${transferForm.transferTime}:00`,
                accompaniedBy: transferForm.accompaniedBy.trim(),
                transferMode: transferForm.transferMode || "Stretcher",
                reasonForTransfer: transferForm.reasonForTransfer.trim() || null,
                transferRemarks: transferForm.handoverRemarks.trim() || null,
            };

            const res = await postRequest(POST_RECOVERY_PATIENT_TRANSFER, payload);
            if (res?.status && res.status !== 200 && res.status !== 201) {
                throw new Error(res?.message || "Failed to confirm patient transfer.");
            }

            showPopup?.(res?.message || "Patient transferred successfully!", "success");
            onTransferSuccess?.();
        } catch (error) {
            console.error("Error confirming patient transfer:", error);
            showPopup?.(
                error?.message ||
                    error?.response?.message ||
                    "Failed to confirm patient transfer. Please try again.",
                "error"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <div className="card mb-3">
                <div className="subTitle mb-0">
                    <h4>Patient Transfer Details</h4>
                </div>
                <div className="card-body">
                    <section className="patient-card mb-3">

                        <div className="details-grid grid-col-3">
                            <div className="detail-item">
                                <span className="detail-label">Current Location</span>
                                <span className="detail-value">
                                    {selectedPatient?.wardName || selectedPatient?.roomName || "-"}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Recovery Bed</span>
                                <span className="detail-value">
                                    {selectedPatient?.bedNumber || selectedPatient?.recoveryBed || selectedPatient?.recoveryBedNo || "--"}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Recovery Duration</span>
                                <span className="detail-value">-</span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Original Ward</span>
                                <span className="detail-value">{selectedPatient?.wardName || "-"}</span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Original Bed</span>
                                <span className="detail-value">{selectedPatient?.bedNumber || "-"}</span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Transfer Clearance</span>
                                <span className="detail-value">
                                    {isTransferCompleted ? (
                                        <span className="badge bg-primary" style={{ fontSize: "12px" }}>
                                            Transferred
                                        </span>
                                    ) : (
                                        recoveryStatusBadge || (
                                            <span className="badge bg-warning text-dark" style={{ fontSize: "12px" }}>Pending</span>
                                        )
                                    )}
                                </span>
                            </div>
                        </div>
                    </section>

                    <div className="mb-4">
                        <label className="form-label">Transfer Destination <span className="text-danger">*</span></label>
                        <div className="radio-options d-flex gap-4">
                            {TRANSFER_DESTINATION_OPTIONS.map((opt) => (
                                <label className="radioLabel" key={opt.value}>
                                    <input
                                        type="radio"
                                        name="transferType"
                                        value={opt.value}
                                        checked={transferType === opt.value}
                                        disabled={isFormLocked}
                                        onChange={() => handleTransferTypeChange(opt.value)}
                                    />
                                    <span>{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Destination Ward <span className="text-danger">*</span></label>
                            <select
                                className={`form-select ${formErrors.destinationWardId ? "is-invalid" : ""}`}
                                value={transferForm.destinationWardId}
                                onChange={(e) => handleFormChange("destinationWardId", e.target.value)}
                                disabled={loadingWards || isFormLocked}
                            >
                                <option value="">
                                    {loadingWards ? "Loading wards..." : "Select Ward"}
                                </option>
                                {wards.map((ward) => (
                                    <option key={ward.wardId} value={ward.wardId}>
                                        {String(ward.wardName || "").trim()}
                                    </option>
                                ))}
                            </select>
                            {formErrors.destinationWardId && (
                                <div className="invalid-feedback">{formErrors.destinationWardId}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Destination Bed <span className="text-danger">*</span></label>
                            <select
                                className={`form-select ${formErrors.destinationBedId ? "is-invalid" : ""}`}
                                value={transferForm.destinationBedId}
                                onChange={(e) => handleFormChange("destinationBedId", e.target.value)}
                                disabled={!transferForm.destinationWardId || loadingBeds || isFormLocked}
                            >
                                <option value="">
                                    {!transferForm.destinationWardId
                                        ? "Select Ward first"
                                        : loadingBeds
                                          ? "Loading beds..."
                                          : beds.length === 0
                                            ? "No beds available"
                                            : "Select Bed"}
                                </option>
                                {beds.map((bed) => (
                                    <option key={bed.bedId} value={bed.bedId}>
                                        {bed.bedNo}
                                    </option>
                                ))}
                            </select>
                            {formErrors.destinationBedId && (
                                <div className="invalid-feedback">{formErrors.destinationBedId}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Date <span className="text-danger">*</span></label>
                            <input
                                type="date"
                                className={`form-control ${formErrors.transferDate ? "is-invalid" : ""}`}
                                value={transferForm.transferDate}
                                onChange={(e) => handleFormChange("transferDate", e.target.value)}
                                disabled={isFormLocked}
                            />
                            {formErrors.transferDate && (
                                <div className="invalid-feedback">{formErrors.transferDate}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Time <span className="text-danger">*</span></label>
                            <input
                                type="time"
                                className={`form-control ${formErrors.transferTime ? "is-invalid" : ""}`}
                                value={transferForm.transferTime}
                                onChange={(e) => handleFormChange("transferTime", e.target.value)}
                                disabled={isFormLocked}
                            />
                            {formErrors.transferTime && (
                                <div className="invalid-feedback">{formErrors.transferTime}</div>
                            )}
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transferred By</label>
                            <input
                                type="text"
                                className="form-control"
                                value={transferForm.transferredBy}
                                readOnly
                            />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Accompanied By <span className="text-danger">*</span></label>
                            <input
                                type="text"
                                className={`form-control ${formErrors.accompaniedBy ? "is-invalid" : ""}`}
                                placeholder="Enter accompanying staff name"
                                value={transferForm.accompaniedBy}
                                onChange={(e) => handleFormChange("accompaniedBy", e.target.value)}
                                disabled={isFormLocked}
                            />
                            {formErrors.accompaniedBy && (
                                <div className="invalid-feedback">{formErrors.accompaniedBy}</div>
                            )}
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Mode</label>
                            <select
                                className="form-select"
                                value={transferForm.transferMode}
                                onChange={(e) => handleFormChange("transferMode", e.target.value)}
                                disabled={isFormLocked}
                            >
                                {(TRANSFER_MODE_OPTIONS.includes(transferForm.transferMode)
                                    ? TRANSFER_MODE_OPTIONS
                                    : [transferForm.transferMode, ...TRANSFER_MODE_OPTIONS]
                                ).map((mode) => (
                                    <option key={mode} value={mode}>
                                        {mode}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Reason for Transfer</label>
                            <textarea
                                className="form-control"
                                placeholder="Enter reason for transfer"
                                value={transferForm.reasonForTransfer}
                                onChange={(e) => handleFormChange("reasonForTransfer", e.target.value)}
                                disabled={isFormLocked}
                            ></textarea>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Handover Instructions / Transfer Remarks</label>
                            <textarea
                                className="form-control"
                                placeholder="Enter patient condition, ongoing care and handover instructions"
                                value={transferForm.handoverRemarks}
                                onChange={(e) => handleFormChange("handoverRemarks", e.target.value)}
                                disabled={isFormLocked}
                            ></textarea>
                        </div>

                    </div>

                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center">
                <button
                    type="button"
                    className="btn btnOutline"
                    onClick={() => setOperativeRecovery(false)}
                    disabled={submitting}
                >
                    <i className="icofont-arrow-left"></i> <span>Back to List</span>
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleConfirmTransfer}
                    disabled={submitting || !isTransferEnabled || isTransferCompleted}
                    title={
                        isTransferCompleted
                            ? "Patient transfer is already completed."
                            : !isTransferEnabled
                              ? "Mark Recovery Status as Ready For Transfer to confirm transfer."
                              : ""
                    }
                >
                    {submitting ? (
                        <>
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                            ></span>
                            Transferring...
                        </>
                    ) : (
                        "Confirm Patient Transfer"
                    )}
                </button>
            </div>
        </>
    );
};

export default PatientTransferTab;