import { useEffect, useState } from "react";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../../Components/Pagination";
import { getRequest } from "../../../../service/apiService";
import {
    OT_BOOKING_STATUS_LOG,
    PATIENT_OT_BOOKINGS,
} from "../../../../config/apiConfig";
import {
    formatDateForDisplay,
    formatDateTimeForDisplay,
} from "../../../../utils/dateUtils";

const WORKFLOW_STEPS = [
    { code: "REQUESTED", label: "Requested" },
    { code: "SCHEDULED", label: "Scheduled" },
    { code: "SENT_TO_OT", label: "Sent to OT" },
    { code: "RECEIVED_IN_OT", label: "Received in OT" },
    { code: "IN_PROGRESS", label: "Surgery In Progress" },
    { code: "COMPLETED", label: "Surgery Completed" },
    { code: "UNDER_RECOVERY", label: "Under Recovery" },
    { code: "READY_FOR_TRANSFER", label: "Ready For Transfer" },
    { code: "PATIENT_TRANSFERRED", label: "Patient transferred to Ward" },
];

const TERMINAL_STATUS_LABELS = {
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
};

const inferStatusCodeFromName = (name) => {
    const normalized = String(name || "").trim().toLowerCase();
    if (!normalized) return "";
    const exactMatch = WORKFLOW_STEPS.find(
        (s) => s.label.toLowerCase() === normalized || s.code.toLowerCase() === normalized
    );
    if (exactMatch) return exactMatch.code;
    if (normalized.includes("reject")) return "REJECTED";
    if (normalized.includes("cancel")) return "CANCELLED";
    if (normalized.includes("transfer")) return "PATIENT_TRANSFERRED";
    if (normalized.includes("ready for transfer")) return "READY_FOR_TRANSFER";
    if (normalized.includes("recovery")) return "UNDER_RECOVERY";
    if (normalized.includes("complete")) return "COMPLETED";
    if (normalized.includes("progress")) return "IN_PROGRESS";
    if (normalized.includes("received in ot")) return "RECEIVED_IN_OT";
    if (normalized.includes("sent to ot")) return "SENT_TO_OT";
    if (normalized.includes("schedul")) return "SCHEDULED";
    if (normalized.includes("request")) return "REQUESTED";
    return "";
};

const buildTimelineItems = (statusLogs = [], fallbackStatusName = "") => {
    const sortedLogs = [...statusLogs].sort((a, b) => {
        const tA = a?.changedDate ? new Date(a.changedDate).getTime() : 0;
        const tB = b?.changedDate ? new Date(b.changedDate).getTime() : 0;
        if (tA !== tB) return tA - tB;
        return (a?.otBookingStatusLogId ?? 0) - (b?.otBookingStatusLogId ?? 0);
    });

    const latestLog = sortedLogs.length > 0 ? sortedLogs[sortedLogs.length - 1] : null;
    const currentCode =
        String(latestLog?.toStatusCode || "").trim().toUpperCase() ||
        inferStatusCodeFromName(fallbackStatusName);

    const logByCode = {};
    sortedLogs.forEach((log) => {
        const toCode = String(log?.toStatusCode || "").trim().toUpperCase();
        if (toCode) {
            logByCode[toCode] = log;
        }
    });

    if (currentCode === "REJECTED" || currentCode === "CANCELLED") {
        const terminalLog = logByCode[currentCode] || latestLog;
        const items = [];
        WORKFLOW_STEPS.forEach((step) => {
            const matchedLog = logByCode[step.code];
            const isFromRequested =
                step.code === "REQUESTED" &&
                sortedLogs.some(
                    (l) => String(l?.fromStatusCode || "").trim().toUpperCase() === "REQUESTED"
                );
            if (matchedLog || isFromRequested) {
                items.push({
                    code: step.code,
                    label: matchedLog?.toStatusName || step.label,
                    state: "completed",
                    dateText: matchedLog?.changedDate
                        ? formatDateTimeForDisplay(matchedLog.changedDate, "-")
                        : "-",
                    changedBy: matchedLog?.changedBy || "",
                    remarks: matchedLog?.actionRemarks || "",
                });
            }
        });
        items.push({
            code: currentCode,
            label: terminalLog?.toStatusName || TERMINAL_STATUS_LABELS[currentCode] || currentCode,
            state: "terminated",
            dateText: terminalLog?.changedDate
                ? formatDateTimeForDisplay(terminalLog.changedDate, "-")
                : "-",
            changedBy: terminalLog?.changedBy || "",
            remarks: terminalLog?.actionRemarks || "",
        });
        return items;
    }

    const currentIndex = WORKFLOW_STEPS.findIndex((s) => s.code === currentCode);
    const isFinalStatus = currentCode === "PATIENT_TRANSFERRED";

    return WORKFLOW_STEPS.map((step, idx) => {
        const matchedLog = logByCode[step.code];

        if (currentIndex !== -1 && idx <= currentIndex) {
            return {
                code: step.code,
                label: matchedLog?.toStatusName || step.label,
                state: "completed",
                dateText: matchedLog?.changedDate
                    ? formatDateTimeForDisplay(matchedLog.changedDate, "-")
                    : "-",
                changedBy: matchedLog?.changedBy || "",
                remarks: matchedLog?.actionRemarks || "",
            };
        }

        if (!isFinalStatus && idx === currentIndex + 1) {
            return {
                code: step.code,
                label: step.label,
                state: "in-progress",
                dateText: "—",
                changedBy: "",
                remarks: "",
            };
        }

        return {
            code: step.code,
            label: step.label,
            state: "pending",
            dateText: "—",
            changedBy: "",
            remarks: "",
        };
    });
};

const formatTitleCase = (value) => {
    if (!value) return "-";
    const str = String(value).trim();
    if (!str) return "-";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const SurgeryRequestTrackingTab = ({ inpatientId = null, selectedPatient = null } = {}) => {
    const resolvedInpatientId =
        inpatientId ?? selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId ?? null;

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [statusLogs, setStatusLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    const fetchPatientOtBookings = async (page = 0, targetInpatientId = resolvedInpatientId) => {
        if (!targetInpatientId) {
            setBookings([]);
            setTotalItems(0);
            setErrorMessage("");
            return;
        }

        setLoading(true);
        setErrorMessage("");
        try {
            const params = new URLSearchParams({
                inpatientId: targetInpatientId,
                page: page,
                size: DEFAULT_ITEMS_PER_PAGE,
            });
            const res = await getRequest(`${PATIENT_OT_BOOKINGS}?${params.toString()}`);
            if (res?.response) {
                const content = Array.isArray(res.response.content)
                    ? res.response.content
                    : Array.isArray(res.response)
                      ? res.response
                      : [];
                setBookings(content);
                setTotalItems(
                    res.response.totalElements !== undefined
                        ? res.response.totalElements
                        : content.length
                );
            } else {
                setBookings([]);
                setTotalItems(0);
            }
        } catch (error) {
            console.error("Error fetching patient OT bookings:", error);
            setBookings([]);
            setTotalItems(0);
            setErrorMessage(error?.message || "Failed to fetch surgery bookings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setSelectedBooking(null);
        setStatusLogs([]);
        setCurrentPage(1);
        fetchPatientOtBookings(0, resolvedInpatientId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resolvedInpatientId]);

    useEffect(() => {
        let isMounted = true;
        const bookingId = selectedBooking?.otBookingId;
        if (!bookingId) {
            setStatusLogs([]);
            return () => {
                isMounted = false;
            };
        }

        const fetchBookingStatusLogs = async () => {
            setLoadingLogs(true);
            try {
                const res = await getRequest(`${OT_BOOKING_STATUS_LOG}/${bookingId}`);
                const list = Array.isArray(res?.response)
                    ? res.response
                    : Array.isArray(res?.response?.content)
                      ? res.response.content
                      : [];
                if (isMounted) {
                    setStatusLogs(list);
                }
            } catch (error) {
                if (error?.status !== 404) {
                    console.error("Error fetching booking status log:", error);
                }
                if (isMounted) {
                    setStatusLogs([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingLogs(false);
                }
            }
        };

        fetchBookingStatusLogs();
        return () => {
            isMounted = false;
        };
    }, [selectedBooking?.otBookingId]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchPatientOtBookings(page - 1, resolvedInpatientId);
    };

    if (selectedBooking) {
        const timelineItems = buildTimelineItems(
            statusLogs,
            selectedBooking.bookingStatus?.name
        );

        return (
            <>
                <div className="card">
                    <div className="subTitle mb-0">
                        <div className="d-flex align-items-center gap-2">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-primary btnBack"
                                title="Back"
                                onClick={() => setSelectedBooking(null)}
                            >
                                <i className="icofont-arrow-left"></i>
                            </button>
                            <h4 className="card-title p-2 mb-0 ps-0">View Tracking</h4>
                        </div>
                    </div>
                    <div className="card-body">
                        <section className="patient-card ">
                            <div className="details-grid grid-col-3">
                                <div className="detail-item">
                                    <span className="detail-label">Booking No.</span>
                                    <span className="detail-value">
                                        {selectedBooking.otBookingNo ||
                                            selectedBooking.bookingNo ||
                                            selectedBooking.otBookingId ||
                                            "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Surgery</span>
                                    <span className="detail-value">
                                        {selectedBooking.surgeryName || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Surgeon</span>
                                    <span className="detail-value">
                                        {selectedBooking.surgeon?.name || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Operation Theatre</span>
                                    <span className="detail-value">
                                        {selectedBooking.operationTheatre?.name || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Priority</span>
                                    <span className="detail-value">
                                        {formatTitleCase(selectedBooking.priority)}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Current Status</span>
                                    <span className="detail-value">
                                        {selectedBooking.bookingStatus?.name || "-"}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <div className="timelineContainer">
                            <h5 className="fw-semibold mb-3">Surgery Tracking Timeline</h5>

                            {loadingLogs ? (
                                <div className="text-center py-4 text-muted">
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                        aria-hidden="true"
                                    ></span>
                                    Loading surgery tracking timeline...
                                </div>
                            ) : (
                                <div className="timeline">
                                    {timelineItems.map((step) => {
                                        const isCompleted = step.state === "completed";
                                        const isInProgress = step.state === "in-progress";
                                        const isTerminated = step.state === "terminated";
                                        const itemClass = isCompleted
                                            ? "completed"
                                            : isInProgress
                                              ? "in-progress"
                                              : "pending";
                                        const statusLabel = isCompleted
                                            ? "Completed"
                                            : isInProgress
                                              ? "In Progress"
                                              : isTerminated
                                                ? step.label
                                                : "Pending";

                                        return (
                                            <div className={`timelineItem ${itemClass}`} key={step.code}>
                                                <div
                                                    className="timelineIcon"
                                                    style={
                                                        isTerminated
                                                            ? {
                                                                  border: "1px solid #dc3545",
                                                                  color: "#dc3545",
                                                                  background: "#fff",
                                                              }
                                                            : undefined
                                                    }
                                                >
                                                    {isCompleted && <span>✓</span>}
                                                    {isInProgress && <span>◷</span>}
                                                    {isTerminated && (
                                                        <span style={{ fontSize: "10px", fontWeight: "bold" }}>
                                                            ✕
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="timeline-content">
                                                    <div className="step-title">{step.label}</div>
                                                    <div className="step-date">
                                                        {step.dateText}
                                                        {step.changedBy ? ` • ${step.changedBy}` : ""}
                                                    </div>
                                                    {step.remarks && (
                                                        <div className="step-date text-muted">
                                                            {step.remarks}
                                                        </div>
                                                    )}
                                                </div>
                                                <div
                                                    className="status"
                                                    style={isTerminated ? { color: "#dc3545" } : undefined}
                                                >
                                                    {statusLabel}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="">
                            <button
                                type="button"
                                className="btn btnOutline"
                                onClick={() => setSelectedBooking(null)}
                            >
                                <i className="icofont-arrow-left"></i> <span>Back</span>
                            </button>
                        </div>

                    </div>

                </div>
            </>
        );
    }

    return (
        <>
            <div className="card">
                <div className="subTitle mb-0">
                    <h4>Surgery Request Tracking</h4>
                </div>
                <div className="card-body">
                    {errorMessage && (
                        <div className="alert alert-danger py-2 mb-3">{errorMessage}</div>
                    )}
                    <div className="table-responsive">
                        <table className="table table-bordered table-hover table-sm align-middle mb-2">
                            <thead className="table-light">
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Surgery</th>
                                    <th>Surgery Date</th>
                                    <th>Operation Theatre</th>
                                    <th>Surgeon</th>
                                    <th>Current Status</th>
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-3 text-muted">
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            ></span>
                                            Loading surgery bookings...
                                        </td>
                                    </tr>
                                ) : bookings.length > 0 ? (
                                    bookings.map((item, idx) => (
                                        <tr
                                            key={item.otBookingId ?? idx}
                                            onClick={() => setSelectedBooking(item)}
                                            style={{ cursor: "pointer" }}
                                        >
                                            <td>{item.otBookingNo || item.otBookingId || "-"}</td>
                                            <td>{item.surgeryName || "-"}</td>
                                            <td>{formatDateForDisplay(item.surgeryDate, "-")}</td>
                                            <td>{item.operationTheatre?.name || "-"}</td>
                                            <td>{item.surgeon?.name || "-"}</td>
                                            <td>{item.bookingStatus?.name || "-"}</td>
                                            <td className="text-center">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedBooking(item);
                                                    }}
                                                >
                                                    View Tracking
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center py-3 text-muted">
                                            No OT bookings found for this patient.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        totalItems={totalItems}
                        itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                        currentPage={currentPage}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </>
    );
};

export default SurgeryRequestTrackingTab;