import { useEffect, useState } from "react";
import Popup from "../../../Components/popup";
import LoadingScreen from "../../../Components/Loading/index";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import { getRequest } from "../../../service/apiService";
import { POST_OPERATIVE_LIST } from "../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../utils/dateUtils";
import PostOperativeRecoveryTab from "./tabs/PostOperativeRecoveryTab";
import PatientTransferTab from "./tabs/PatientTransferTab";

const normalizeRecoveryStatusCode = (recoveryStatus) => {
    const code = String(recoveryStatus || "").trim().toUpperCase();
    if (code === "U" || code === "UNDER_RECOVERY") return "UNDER_RECOVERY";
    if (code === "R" || code === "READY_FOR_TRANSFER") return "READY_FOR_TRANSFER";
    if (code === "T" || code === "TRANSFERRED" || code === "PATIENT_TRANSFERRED") {
        return "PATIENT_TRANSFERRED";
    }
    return code;
};

const getRecoveryStatusBadge = (recoveryStatus, statusName = "") => {
    const code = normalizeRecoveryStatusCode(recoveryStatus);
    if (code === "UNDER_RECOVERY") {
        return (
            <span className="badge bg-info text-dark">
                {statusName || "Under Recovery"}
            </span>
        );
    }
    if (code === "READY_FOR_TRANSFER") {
        return (
            <span className="badge bg-success">
                {statusName || "Ready for Transfer"}
            </span>
        );
    }
    if (code === "PATIENT_TRANSFERRED") {
        return (
            <span className="badge bg-primary">
                {statusName || "Patient transferred"}
            </span>
        );
    }
    if (code) {
        return (
            <span className="badge bg-secondary">
                {statusName || code}
            </span>
        );
    }
    return (
        <span className="badge bg-warning text-dark">
            {statusName || "Pending for Recovery"}
        </span>
    );
};

const calculateAgeLabel = (dob, fallbackAge) => {
    if (fallbackAge) return fallbackAge;
    if (!dob) return "";
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return "";
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        years -= 1;
    }
    return years >= 0 ? `${years} Years` : "";
};

const PostOperativeRecovery = () => {
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [activeTab, setActiveTab] = useState("recovery");
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [popupMessage, setPopupMessage] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [searchPatientName, setSearchPatientName] = useState("");
    const [searchMobileNo, setSearchMobileNo] = useState("");
    const [appliedFilters, setAppliedFilters] = useState({
        patientName: "",
        mobileNo: "",
    });

    const showPopup = (message, type = "info") => {
        setPopupMessage({
            message,
            type,
            onClose: () => setPopupMessage(null),
        });
    };

    const fetchPostOperativeList = async (page = 0, filters = appliedFilters) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page,
                size: DEFAULT_ITEMS_PER_PAGE,
            });
            if (filters.patientName && filters.patientName.trim()) {
                params.append("patientName", filters.patientName.trim());
            }
            if (filters.mobileNo && filters.mobileNo.trim()) {
                params.append("mobileNo", filters.mobileNo.trim());
            }

            const res = await getRequest(`${POST_OPERATIVE_LIST}?${params.toString()}`);
            if (res?.response) {
                const content = Array.isArray(res.response.content)
                    ? res.response.content
                    : Array.isArray(res.response)
                        ? res.response
                        : [];
                setPatients(content);
                setTotalItems(
                    res.response.totalElements !== undefined
                        ? res.response.totalElements
                        : content.length
                );
            } else {
                setPatients([]);
                setTotalItems(0);
            }
        } catch (error) {
            console.error("Error fetching post-operative recovery list:", error);
            setPatients([]);
            setTotalItems(0);
            showPopup(
                error?.message || "Failed to fetch post-operative recovery list.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPostOperativeList(0, { patientName: "", mobileNo: "" });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSearch = () => {
        const nextFilters = {
            patientName: searchPatientName,
            mobileNo: searchMobileNo,
        };
        setAppliedFilters(nextFilters);
        setCurrentPage(1);
        fetchPostOperativeList(0, nextFilters);
    };

    const handleReset = () => {
        const cleared = { patientName: "", mobileNo: "" };
        setSearchPatientName("");
        setSearchMobileNo("");
        setAppliedFilters(cleared);
        setCurrentPage(1);
        fetchPostOperativeList(0, cleared);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchPostOperativeList(page - 1, appliedFilters);
    };

    const openPatientDetail = (patient) => {
        setSelectedPatient(patient);
        setActiveTab("recovery");
    };

    const closePatientDetail = () => {
        setSelectedPatient(null);
    };

    const handleTransferSuccess = () => {
        setSelectedPatient(null);
        setActiveTab("recovery");
        fetchPostOperativeList(currentPage - 1, appliedFilters);
    };

    const selectedStatusCode = normalizeRecoveryStatusCode(
        selectedPatient?.statusCode ?? selectedPatient?.recoveryStatus
    );
    const isTransferTabEnabled =
        selectedStatusCode === "READY_FOR_TRANSFER" ||
        selectedStatusCode === "PATIENT_TRANSFERRED";

    // ============================================================
    // RENDER: TAB CONTENT
    // ============================================================
    const renderTabContent = () => {
        const setOperativeRecoveryCompat = (val) => {
            if (!val) closePatientDetail();
        };
        switch (activeTab) {
            case "recovery":
                return (
                    <PostOperativeRecoveryTab
                        setOperativeRecovery={setOperativeRecoveryCompat}
                        selectedPatient={selectedPatient}
                        showPopup={showPopup}
                        onRecoveryStatusLoaded={(loadedStatus) => {
                            setSelectedPatient((prev) => {
                                if (!prev) return prev;
                                if (
                                    normalizeRecoveryStatusCode(
                                        prev.statusCode ?? prev.recoveryStatus
                                    ) === "PATIENT_TRANSFERRED"
                                ) {
                                    return prev;
                                }
                                return {
                                    ...prev,
                                    statusCode: loadedStatus,
                                    recoveryStatus: loadedStatus,
                                };
                            });
                        }}
                        onRecoverySaved={(nextStatus) => {
                            setSelectedPatient((prev) =>
                                prev
                                    ? {
                                          ...prev,
                                          statusCode: nextStatus,
                                          recoveryStatus: nextStatus,
                                          statusName:
                                              nextStatus === "READY_FOR_TRANSFER"
                                                  ? "Ready for Transfer"
                                                  : nextStatus === "UNDER_RECOVERY"
                                                    ? "Under Recovery"
                                                    : prev.statusName,
                                      }
                                    : prev
                            );
                            fetchPostOperativeList(currentPage - 1, appliedFilters);
                        }}
                    />
                );
            case "transfer":
                return (
                    <PatientTransferTab
                        setOperativeRecovery={setOperativeRecoveryCompat}
                        selectedPatient={selectedPatient}
                        recoveryStatusBadge={getRecoveryStatusBadge(
                            selectedPatient?.statusCode ?? selectedPatient?.recoveryStatus,
                            selectedPatient?.statusName
                        )}
                        showPopup={showPopup}
                        isTransferEnabled={isTransferTabEnabled}
                        onTransferSuccess={handleTransferSuccess}
                    />
                );
            default:
                return null;
        }
    };

    if (selectedPatient) {
        const ageLabel = calculateAgeLabel(
            selectedPatient.patientDob,
            selectedPatient.age
        );
        const ageGenderDisplay =
            [ageLabel, selectedPatient.gender || selectedPatient.genderName]
                .filter(Boolean)
                .join(" / ") || "-";
        const anaesthesiaDisplay =
            String(selectedPatient.isAnesthesiaRequired || "").toUpperCase() === "N"
                ? "Not Required"
                : selectedPatient.anaesthesiaTypeName || "-";

        return (
            <>
                <div className="content-wrapper">
                    <div className="card">
                        <div className="card-header">
                            <div className="d-flex align-items-center gap-2">
                                <button
                                    className="btn-back"
                                    title="Back"
                                    onClick={closePatientDetail}
                                >
                                    <i className="icofont-arrow-left"></i>
                                </button>
                                <h4 className="card-title p-2 mb-0 ps-0">
                                    Post-Operative Recovery & Patient Transfer
                                </h4>
                            </div>
                        </div>
                        <div className="card-body">
                            <section className="patient-card">
                                <div className="patient-header">
                                    <h4>{selectedPatient.patientName || "-"}</h4>
                                    <p>
                                        IPD No.{" "}
                                        <strong>{selectedPatient.admissionNo || "-"}</strong>
                                    </p>
                                </div>

                                <div className="details-grid grid-col-4">
                                    <div className="detail-item">
                                        <span className="detail-label">Age / Gender</span>
                                        <span className="detail-value">{ageGenderDisplay}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Mobile No.</span>
                                        <span className="detail-value">
                                            {selectedPatient.mobileNo || "-"}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Booking No.</span>
                                        <span className="detail-value">
                                            {selectedPatient.bookingNo || "-"}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgery</span>
                                        <span className="detail-value">
                                            {selectedPatient.surgeryName || "-"}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgeon</span>
                                        <span className="detail-value">
                                            {selectedPatient.surgeonName || "-"}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Anaesthesia</span>
                                        <span className="detail-value">
                                            {anaesthesiaDisplay}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Operation Theatre</span>
                                        <span className="detail-value">
                                            {selectedPatient.otName || "-"}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Allocated Ward</span>
                                        <span className="detail-value">
                                            {selectedPatient.wardName || "-"}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Allocated Bed</span>
                                        <span className="detail-value">
                                            {selectedPatient.bedNumber || "-"}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Surgery End Time</span>
                                        <span className="detail-value">
                                            {formatDateTimeForDisplay(
                                                selectedPatient.surgeryEndDatetime,
                                                "-"
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            <div className="tabsContainer">
                                <div className="tabs-header">
                                    <button
                                        type="button"
                                        className={
                                            activeTab === "recovery" ? "tab active" : "tab"
                                        }
                                        onClick={() => setActiveTab("recovery")}
                                    >
                                        Post-Operative Recovery
                                    </button>
                                    <button
                                        type="button"
                                        className={
                                            activeTab === "transfer" ? "tab active" : "tab"
                                        }
                                        disabled={!isTransferTabEnabled}
                                        title={
                                            !isTransferTabEnabled
                                                ? "Mark Recovery Status as Ready For Transfer to enable Patient Transfer"
                                                : "Patient Transfer"
                                        }
                                        style={
                                            !isTransferTabEnabled
                                                ? { opacity: 0.55, cursor: "not-allowed" }
                                                : undefined
                                        }
                                        onClick={() => {
                                            if (!isTransferTabEnabled) return;
                                            setActiveTab("transfer");
                                        }}
                                    >
                                        Patient Transfer
                                    </button>
                                </div>

                                <div className="tabs-content">{renderTabContent()}</div>
                            </div>
                        </div>
                    </div>
                </div>
                {popupMessage && (
                    <Popup
                        message={popupMessage.message}
                        type={popupMessage.type}
                        onClose={popupMessage.onClose}
                    />
                )}
            </>
        );
    }

    return (
        <>
            <div className="content-wrapper">
                {loading && <LoadingScreen />}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title p-1 mb-0 ps-0">
                            Post-Operative Recovery & Patient Transfer
                        </h4>
                    </div>
                    <div className="card-body">
                        <div className="row align-items-end mb-2">
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Patient Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter patient name"
                                    value={searchPatientName}
                                    onChange={(e) => setSearchPatientName(e.target.value)}
                                />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Mobile No.</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter mobile number"
                                    minLength={10}
                                    maxLength={10}
                                    value={searchMobileNo}
                                    onChange={(e) =>
                                        setSearchMobileNo(e.target.value.replace(/\D/g, "").slice(0, 10))
                                    }
                                />
                            </div>
                            <div className="col-md-3 mb-3">
                                <button
                                    type="button"
                                    className="btn btn-primary me-2"
                                    onClick={handleSearch}
                                    disabled={loading}
                                >
                                    <i className="fa fa-search me-1"></i> Search
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleReset}
                                    disabled={loading}
                                >
                                    <i className="fa fa-refresh me-1"></i> Reset
                                </button>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-bordered table-hover table-sm align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Booking No.</th>
                                        <th>Patient Name</th>
                                        <th>Surgery</th>
                                        <th>Allocated Ward</th>
                                        <th>Recovery Bed</th>
                                        <th className="text-center">Status</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {patients.length > 0 ? (
                                        patients.map((item, idx) => (
                                            <tr
                                                key={
                                                    item.otSurgeryExecutionId ??
                                                    item.otBookingId ??
                                                    idx
                                                }
                                                onClick={() => openPatientDetail(item)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <td>{item.bookingNo || "-"}</td>
                                                <td>{item.patientName || "-"}</td>
                                                <td>{item.surgeryName || "-"}</td>
                                                <td>{item.wardName || "-"}</td>
                                                <td>
                                                    {item.bedNumber ||
                                                        item.recoveryBed ||
                                                        item.recoveryBedNo ||
                                                        "--"}
                                                </td>
                                                <td className="text-center">
                                                    {getRecoveryStatusBadge(
                                                        item.statusCode ?? item.recoveryStatus,
                                                        item.statusName
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openPatientDetail(item);
                                                        }}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-3 text-muted">
                                                {loading
                                                    ? "Loading patients..."
                                                    : "No patients found."}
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
            </div>
            {popupMessage && (
                <Popup
                    message={popupMessage.message}
                    type={popupMessage.type}
                    onClose={popupMessage.onClose}
                />
            )}
        </>
    );
};

export default PostOperativeRecovery;