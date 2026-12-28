
const STATUS_META = {
    Completed: {
        color: "#26965a",
        borderColor: "#e3e7eb",
        icon: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
            </>
        ),
    },
    Pending: {
        color: "#d97706",
        borderColor: "#fde68a",
        icon: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
    },
    "Not Applicable": {
        color: "#6c757d",
        borderColor: "#e3e7eb",
        icon: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12h8" />
            </>
        ),
    },
};

const FinalizationTab = ({
    getExecutionStatusBadge,
    isAnaesthesiaSaved = false,
    isOperativeSaved = false,
    isSelectedPatientAnesthesiaRequired = true,
    operativeDetails = {},
    savedConsumablesList = [],
    savedConsumablesTotalItems = 0,
    savedDrugsList = [],
    savedDrugsTotalItems = 0,
    selectedPatient = null,
}) => {
    const surgeryOutcomeStatus =
        selectedPatient?.executionStatus || selectedPatient?.status || "Pending";
    const verificationItems = [
        {
            title: "Anaesthesia Details",
            status: !isSelectedPatientAnesthesiaRequired
                ? "Not Applicable"
                : isAnaesthesiaSaved
                    ? "Completed"
                    : "Pending",
        },
        {
            title: "Drugs Entry",
            status:
                savedDrugsTotalItems > 0 || savedDrugsList.length > 0
                    ? "Completed"
                    : "Pending",
        },
        {
            title: "Consumables Entry",
            status:
                savedConsumablesTotalItems > 0 || savedConsumablesList.length > 0
                    ? "Completed"
                    : "Pending",
        },
        {
            title: "Implants Entry",
            status: "Not Applicable",
        },
        {
            title: "Operative Details",
            status:
                isOperativeSaved || Boolean(operativeDetails?.otSurgeryDetailId)
                    ? "Completed"
                    : "Pending",
        },
    ];

    return (
        <>
            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Surgery Execution Summary</h4>
                </div>
                <section className="patient-card mb-0" style={{borderRadius:"0"}}>
                    <div className="details-grid grid-col-3">
                        <div className="detail-item">
                            <span className="detail-label">Surgery Start Time</span>
                            <span className="detail-value">10:00 AM</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Surgery End Time</span>
                            <span className="detail-value">12:00 PM</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Surgery Duration</span>
                            <span className="detail-value">120 Minutes</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Primary Surgeon</span>
                            <span className="detail-value">Pratap Kumar Singh</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Anaesthetist</span>
                            <span className="detail-value">Assigned Anaesthetist</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Surgery Outcome</span>
                            <span className="detail-value">
                                {getExecutionStatusBadge ? (
                                    getExecutionStatusBadge(surgeryOutcomeStatus, { fontSize: "11px" })
                                ) : (
                                    <span className="badge bg-secondary" style={{ fontSize: "11px" }}>
                                        {surgeryOutcomeStatus}
                                    </span>
                                )}
                            </span>
                        </div>
                    </div>
                </section>
            </div>

            <div className="card">
                <div className="subTitle mb-0">
                    <h4>Execution Details Verification</h4>
                </div>
                <div className="card-body">
                    <div className="verification-grid">
                        {verificationItems.map((item) => {
                            const meta = STATUS_META[item.status] || STATUS_META.Pending;
                            return (
                                <div
                                    className="verification-card"
                                    key={item.title}
                                    style={{ borderColor: meta.borderColor }}
                                >
                                    <div className="status-icon" style={{ color: meta.color }}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            {meta.icon}
                                        </svg>
                                    </div>
                                    <div className="card-content">
                                        <span className="card-title">{item.title}</span>
                                        <span className="card-status" style={{ color: meta.color }}>
                                            {item.status}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
};

export default FinalizationTab;