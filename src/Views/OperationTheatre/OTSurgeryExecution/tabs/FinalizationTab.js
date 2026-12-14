
const FinalizationTab = () => {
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
                                <span className="badge bg-success" style={{ fontSize: "11px" }}>Completed</span>
                            </span>
                        </div>
                    </div>
                </section>
            </div>

            <div class="card">
                <div className="subTitle mb-0">
                    <h4>Execution Details Verification</h4>
                </div>
                <div className="card-body">
                    <div class="verification-grid">
                    <div class="verification-card">
                        <div class="status-icon">
                            <svg viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 2.5 2.5L16 9" />
                            </svg>
                        </div>
                        <div class="card-content">
                            <span class="card-title">Anaesthesia Details</span>
                            <span class="card-status">Completed</span>
                        </div>
                    </div>

                    <div class="verification-card">
                        <div class="status-icon">
                            <svg viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 2.5 2.5L16 9" />
                            </svg>
                        </div>
                        <div class="card-content">
                            <span class="card-title">Drugs Entry</span>
                            <span class="card-status">Completed</span>
                        </div>
                    </div>

                    <div class="verification-card">
                        <div class="status-icon">
                            <svg viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 2.5 2.5L16 9" />
                            </svg>
                        </div>
                        <div class="card-content">
                            <span class="card-title">Consumables Entry</span>
                            <span class="card-status">Completed</span>
                        </div>
                    </div>

                    <div class="verification-card">
                        <div class="status-icon">
                            <svg viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 2.5 2.5L16 9" />
                            </svg>
                        </div>
                        <div class="card-content">
                            <span class="card-title">Implants Entry</span>
                            <span class="card-status">Not Applicable</span>
                        </div>
                    </div>


                    <div class="verification-card">
                        <div class="status-icon">
                            <svg viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 2.5 2.5L16 9" />
                            </svg>
                        </div>
                        <div class="card-content">
                            <span class="card-title">Operative Details</span>
                            <span class="card-status">Completed</span>
                        </div>
                    </div>
                </div>
                </div>
            </div>
        </>
    )
}

export default FinalizationTab;