import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Popup from "../../../Components/popup";
import LoadingScreen from "../../../Components/Loading/index";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import { getRequest } from "../../../service/apiService";
import { SURGERY_DETAIL, SURGERY_HISTORY, OT_TEAM_MEMBER } from "../../../config/apiConfig";
import { formatDateForDisplay } from "../../../utils/dateUtils";
import SummaryViewTab from "./tabs/SummaryViewTab";
import AnaesthesiaViewTab from "./tabs/AnaesthesiaViewTab";
import DrugsViewTab from "./tabs/DrugsViewTab";
import ConsumablesViewTab from "./tabs/ConsumablesViewTab";
import ImplantsViewTab from "./tabs/ImplantsViewTab";
import OperativeDetailsViewTab from "./tabs/OperativeDetailsViewTab";
import SignOutViewTab from "./tabs/SignOutViewTab";
import RecoveryViewTab from "./tabs/RecoveryViewTab";
import TransferDetailsViewTab from "./tabs/TransferDetailsViewTab";

const calculateAgeYearMonthFromDob = (dob) => {
    if (!dob) return "";
    let birthDate;
    if (typeof dob === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
        const [y, m, d] = dob.trim().split("-").map(Number);
        birthDate = new Date(y, m - 1, d);
    } else {
        birthDate = new Date(dob);
    }
    if (isNaN(birthDate.getTime())) return "";

    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    const days = today.getDate() - birthDate.getDate();

    if (days < 0) months -= 1;
    if (months < 0) {
        years -= 1;
        months += 12;
    }
    if (years < 0) return "";
    return `${years}Y ${months}M`;
};

const tabsHistory = [
    { key: "summary", label: "Summary" },
    { key: "anaesthesia", label: "Anaesthesia" },
    { key: "drugs", label: "Drugs" },
    { key: "consumables", label: "Consumables" },
    { key: "Implants", label: "Implants" },
    { key: "operativeDetails", label: "Operative Details" },
    { key: "signOut", label: "Sign Out" },
    { key: "recovery", label: "Recovery" },
    { key: "transferDetails", label: "Transfer Details" },
];

const getSurgeryHistoryStatusBadge = (statusCode, statusName = "") => {
    const code = String(statusCode || "").trim().toUpperCase();
    if (code === "PATIENT_TRANSFERRED") {
        return <span className="badge text-bg-success">Completed</span>;
    }
    if (statusName) {
        return <span className="badge bg-info text-dark">{statusName}</span>;
    }
    if (code) {
        return <span className="badge bg-secondary">{code}</span>;
    }
    return <span className="badge bg-secondary">-</span>;
};

const SurgeryHistory = ({ inpatientId = null, hideFilters = false } = {}) => {
    const [selectedSurgery, setSelectedSurgery] = useState(null);
    const [activeTab, setActiveTab] = useState("summary");
    const [operativeData, setOperativeData] = useState(null);
    const [loadingOperative, setLoadingOperative] = useState(false);
    const [teamMembers, setTeamMembers] = useState([]);
    const [historyList, setHistoryList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [popupMessage, setPopupMessage] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [patientName, setPatientName] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [appliedFilters, setAppliedFilters] = useState({
        patientName: "",
        fromDate: "",
        toDate: "",
    });

    const location = useLocation();
    const isWardManagement = location.pathname === "/WardManagement";
    const shouldHideFilters = hideFilters || isWardManagement;

    const showPopup = (message, type = "info") => {
        setPopupMessage({
            message,
            type,
            onClose: () => setPopupMessage(null),
        });
    };

    const fetchSurgeryHistory = async (
        page = 0,
        filters = appliedFilters,
        targetInpatientId = inpatientId
    ) => {
        if (shouldHideFilters && !targetInpatientId) {
            setHistoryList([]);
            setTotalItems(0);
            return;
        }

        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page,
                size: DEFAULT_ITEMS_PER_PAGE,
            });
            if (targetInpatientId) {
                params.append("inpatientId", targetInpatientId);
            }
            if (!shouldHideFilters) {
                if (filters.patientName && filters.patientName.trim()) {
                    params.append("patientName", filters.patientName.trim());
                }
                if (filters.fromDate) {
                    params.append("fromDate", filters.fromDate);
                }
                if (filters.toDate) {
                    params.append("toDate", filters.toDate);
                }
            }

            const res = await getRequest(`${SURGERY_HISTORY}?${params.toString()}`);
            if (res?.response) {
                const content = Array.isArray(res.response.content)
                    ? res.response.content
                    : Array.isArray(res.response)
                        ? res.response
                        : [];
                setHistoryList(content);
                setTotalItems(
                    res.response.totalElements !== undefined
                        ? res.response.totalElements
                        : content.length
                );
            } else {
                setHistoryList([]);
                setTotalItems(0);
            }
        } catch (error) {
            console.error("Error fetching surgery history:", error);
            setHistoryList([]);
            setTotalItems(0);
            showPopup(
                error?.message || "Failed to fetch surgery history.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setSelectedSurgery(null);
        setCurrentPage(1);
        fetchSurgeryHistory(
            0,
            { patientName: "", fromDate: "", toDate: "" },
            inpatientId
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inpatientId, shouldHideFilters]);

    useEffect(() => {
        let isMounted = true;
        const bookingId = selectedSurgery?.otBookingId ?? selectedSurgery?.id;

        if (!bookingId) {
            setOperativeData(null);
            setTeamMembers([]);
            setLoadingOperative(false);
            return () => {
                isMounted = false;
            };
        }

        const fetchPrefetchedOperativeDetails = async () => {
            setOperativeData(null);
            setTeamMembers([]);
            setLoadingOperative(true);

            const [detailResult, teamResult] = await Promise.allSettled([
                getRequest(`${SURGERY_DETAIL}/${bookingId}`),
                getRequest(`${OT_TEAM_MEMBER}?otBookingId=${bookingId}`),
            ]);

            if (!isMounted) return;

            if (detailResult.status === "fulfilled") {
                setOperativeData(detailResult.value?.response || null);
            } else {
                if (detailResult.reason?.status !== 404) {
                    console.error("Error fetching surgery operative details:", detailResult.reason);
                }
                setOperativeData(null);
            }

            if (teamResult.status === "fulfilled") {
                const resp = teamResult.value?.response;
                const list = Array.isArray(resp?.teamMembers)
                    ? resp.teamMembers
                    : Array.isArray(resp)
                      ? resp
                      : [];
                setTeamMembers(list);
            } else {
                setTeamMembers([]);
            }

            setLoadingOperative(false);
        };

        fetchPrefetchedOperativeDetails();
        return () => {
            isMounted = false;
        };
    }, [selectedSurgery]);

    const handleSearch = () => {
        const nextFilters = {
            patientName,
            fromDate,
            toDate,
        };
        setAppliedFilters(nextFilters);
        setCurrentPage(1);
        fetchSurgeryHistory(0, nextFilters);
    };

    const handleReset = () => {
        const cleared = { patientName: "", fromDate: "", toDate: "" };
        setPatientName("");
        setFromDate("");
        setToDate("");
        setAppliedFilters(cleared);
        setCurrentPage(1);
        fetchSurgeryHistory(0, cleared);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchSurgeryHistory(page - 1, appliedFilters);
    };

    const openHistoryDetails = (item) => {
        setSelectedSurgery(item);
        setActiveTab("summary");
    };

    const closeHistoryDetails = () => {
        setSelectedSurgery(null);
        setOperativeData(null);
        setTeamMembers([]);
    };

    const renderTabOtSurgery = () => {
        const bookingId = selectedSurgery?.otBookingId ?? selectedSurgery?.id;
        const executionId = selectedSurgery?.otSurgeryExecutionId;
        switch (activeTab) {
            case "summary":
                return (
                    <SummaryViewTab
                        selectedSurgery={selectedSurgery}
                        operativeData={operativeData}
                        loadingOperative={loadingOperative}
                    />
                );
            case "anaesthesia":
                return (
                    <AnaesthesiaViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "drugs":
                return (
                    <DrugsViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "consumables":
                return (
                    <ConsumablesViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "Implants":
                return (
                    <ImplantsViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "operativeDetails":
                return (
                    <OperativeDetailsViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                        operativeData={operativeData}
                        loadingOperative={loadingOperative}
                        teamMembers={teamMembers}
                    />
                );
            case "signOut":
                return (
                    <SignOutViewTab
                        otBookingId={bookingId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "recovery":
                return (
                    <RecoveryViewTab
                        otSurgeryExecutionId={executionId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            case "transferDetails":
                return (
                    <TransferDetailsViewTab
                        otSurgeryExecutionId={executionId}
                        selectedSurgery={selectedSurgery}
                    />
                );
            default: return null;
        }
    };

    if (selectedSurgery) {
        const ageLabel = calculateAgeYearMonthFromDob(
            selectedSurgery.patientDob ?? selectedSurgery.dob
        );
        const ageGenderDisplay =
            [ageLabel, selectedSurgery.gender].filter(Boolean).join(" / ") || "-";

        return (
            <>
                <div className="content-wrapper">
                    <div className={isWardManagement ? "" : "card"}>
                        <div className={isWardManagement ? "subTitle" : "card-header mb-0"}>
                            <div className="d-flex align-items-center gap-2">
                                <button
                                    type="button"
                                    className={isWardManagement ? "btn btn-sm btn-outline-primary btnBack" : "btn-back"}
                                    title="Back"
                                    onClick={closeHistoryDetails}
                                >
                                    <i className="icofont-arrow-left"></i>
                                </button>
                                <h4 className={isWardManagement ? "" : "p-1 mb-0 ps-0"}>
                                    Surgery History - View Details
                                </h4>
                            </div>
                        </div>
                        <div className={isWardManagement ? "" : "card-body"}>
                            <section className="patient-card ">
                                <div className="patient-header">
                                    <h4>{selectedSurgery.patientName || "-"}</h4>
                                    <p>
                                        Admission No.: <strong>{selectedSurgery.admissionNo || "-"}</strong>
                                    </p>
                                </div>
                                <div className="details-grid grid-col-3">
                                    <div className="detail-item">
                                        <span className="detail-label">Age / Gender</span>
                                        <span className="detail-value">{ageGenderDisplay}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Mobile No.</span>
                                        <span className="detail-value">{selectedSurgery.mobileNo || "-"}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Booking No.</span>
                                        <span className="detail-value">{selectedSurgery.bookingNo || "-"}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgery</span>
                                        <span className="detail-value">{selectedSurgery.surgeryName || "-"}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgery Date</span>
                                        <span className="detail-value">
                                            {formatDateForDisplay(
                                                selectedSurgery.surgeryStartDatetime ||
                                                selectedSurgery.surgeryEndDatetime,
                                                "-"
                                            )}
                                        </span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Primary Surgeon</span>
                                        <span className="detail-value">{selectedSurgery.surgeonName || "-"}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Operation Theatre</span>
                                        <span className="detail-value">{selectedSurgery.otName || "-"}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgery Status</span>
                                        <span className="detail-value">
                                            {selectedSurgery.statusName || "-"}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            <div className="tab-container mb-3">
                                {/* Tab Navigation */}
                                <ul className="nav nav-tabs">
                                    {tabsHistory.map((tab) => {
                                        return (
                                            <li className="nav-item" key={tab.key}>
                                                <button
                                                    type="button"
                                                    className={`nav-link ${activeTab === tab.key ? "active" : ""}`}
                                                    onClick={() => setActiveTab(tab.key)}
                                                >
                                                    {tab.label}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                                {/* Tab Content */}
                                <div className="tab-content-panel">{renderTabOtSurgery()}</div>
                            </div>

                            <div className="d-flex justify-content-end gap-2">
                                <button type="button" className="btn btn-secondary" onClick={closeHistoryDetails}>
                                    Close
                                </button>
                                <button type="button" className="btn btn-warning">
                                    <i className="fa fa-print"></i> Print Surgery Report
                                </button>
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
                <div className={isWardManagement ? "" : "card"}>
                    <div className={isWardManagement ? "subTitle" : "card-header mb-0"}>
                        <h4 className={isWardManagement ? "" : "p-1 mb-0 ps-0"}>Surgery History</h4>
                    </div>
                    <div className={isWardManagement ? "" : "card-body"}>
                        {!shouldHideFilters && (
                            <div className="row align-items-end mb-2">
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Patient Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter patient name"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                handleSearch();
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">From Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                    />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">To Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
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
                        )}
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover table-sm align-middle mb-2">
                                <thead className="table-light">
                                    <tr>
                                        <th>Booking No.</th>
                                        <th>Patient Name</th>
                                        <th>Surgery Date</th>
                                        <th>Surgery</th>
                                        <th>Surgeon</th>
                                        <th>Anaesthesia</th>
                                        <th className="text-center">Status</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historyList.length > 0 ? (
                                        historyList.map((item, idx) => {
                                            const anaesthesiaDisplay =
                                                String(item.isAnesthesiaRequired || "")
                                                    .trim()
                                                    .toUpperCase() === "N"
                                                    ? "None"
                                                    : item.anaesthesiaTypeName || "-";
                                            return (
                                                <tr
                                                    key={
                                                        item.otSurgeryExecutionId ??
                                                        item.otBookingId ??
                                                        idx
                                                    }
                                                    onClick={() => openHistoryDetails(item)}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    <td>{item.bookingNo || "-"}</td>
                                                    <td>{item.patientName || "-"}</td>
                                                    <td>
                                                        {formatDateForDisplay(
                                                            item.surgeryStartDatetime ||
                                                            item.surgeryEndDatetime,
                                                            "-"
                                                        )}
                                                    </td>
                                                    <td>{item.surgeryName || "-"}</td>
                                                    <td>{item.surgeonName || "-"}</td>
                                                    <td>{anaesthesiaDisplay}</td>
                                                    <td className="text-center">
                                                        {getSurgeryHistoryStatusBadge(
                                                            item.statusCode,
                                                            item.statusName
                                                        )}
                                                    </td>
                                                    <td className="text-center">
                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-primary btn-sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openHistoryDetails(item);
                                                            }}
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center py-3 text-muted">
                                                {loading
                                                    ? "Loading surgery history..."
                                                    : "No surgery history found."}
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

export default SurgeryHistory;
