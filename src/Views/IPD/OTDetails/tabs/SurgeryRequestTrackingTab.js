import { useState } from "react";

const SurgeryRequestTrackingTab = () => {
    const [isViewTracking, setIsViewTracking] = useState(false);


    if (isViewTracking) {
        return (
            <>
                <div className="card">
                    <div className="subTitle mb-0">
                        <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-sm btn-outline-primary btnBack" title="Back" onClick={() => setIsViewTracking(false)}><i className="icofont-arrow-left"></i></button>
                            <h4 className="card-title p-2 mb-0 ps-0">View Tracking</h4>
                        </div>
                    </div>
                    <div className="card-body">
                        <section className="patient-card ">
                            <div className="details-grid grid-col-3">
                                <div className="detail-item">
                                    <span className="detail-label">Booking No.</span>
                                    <span className="detail-value">OT/26-27/11</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Surgery</span>
                                    <span className="detail-value">Ear Syringing</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Surgeon</span>
                                    <span className="detail-value">Pratap Kumar Singh</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Operation Theatre</span>
                                    <span className="detail-value">OT-01</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Priority</span>
                                    <span className="detail-value">Elective</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Current Location</span>
                                    <span className="detail-value">Recovery Room</span>
                                </div>
                            </div>
                        </section>


                        <div className="timelineContainer">
                            <h5 className="fw-semibold mb-3">Surgery Tracking Timeline aa</h5>

                            <div className="timeline">

                                <div className="timelineItem completed">
                                    <div className="timelineIcon">
                                        <span>✓</span>
                                    </div>
                                    <div className="timeline-content">
                                        <div className="step-title">OT Request Raised</div>
                                        <div className="step-date">07/11/2026 - 10:00 AM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">OT Booking Confirmed</div>
                                        <div className="step-date">07/11/2026 - 11:00 AM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Pre-Anaesthesia Clearance</div>
                                        <div className="step-date">08/11/2026 - 02:00 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Ward Preparation</div>
                                        <div className="step-date">08/11/2026 - 03:00 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Patient Sent to OT</div>
                                        <div className="step-date">08/11/2026 - 03:30 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Patient Received in OT</div>
                                        <div className="step-date">08/11/2026 - 03:40 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Surgery Started</div>
                                        <div className="step-date">08/11/2026 - 04:00 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem completed">
                                    <div className="timelineIcon"><span>✓</span></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Surgery Completed & Sign Out</div>
                                        <div className="step-date">08/11/2026 - 05:00 PM</div>
                                    </div>
                                    <div className="status">Completed</div>
                                </div>

                                <div className="timelineItem in-progress">
                                    <div className="timelineIcon">
                                        <span>◷</span>
                                    </div>
                                    <div className="timeline-content">
                                        <div className="step-title">Post-Operative Recovery</div>
                                        <div className="step-date">08/11/2026 - 05:10 PM</div>
                                    </div>
                                    <div className="status">In Progress</div>
                                </div>

                                <div className="timelineItem pending">
                                    <div className="timelineIcon"></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Transfer Clearance</div>
                                        <div className="step-date">—</div>
                                    </div>
                                    <div className="status">Pending</div>
                                </div>

                                <div className="timelineItem pending">
                                    <div className="timelineIcon"></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Transfer to Ward / ICU</div>
                                        <div className="step-date">—</div>
                                    </div>
                                    <div className="status">Pending</div>
                                </div>

                                <div className="timelineItem pending">
                                    <div className="timelineIcon"></div>
                                    <div className="timeline-content">
                                        <div className="step-title">Patient Received in Ward / ICU</div>
                                        <div className="step-date">—</div>
                                    </div>
                                    <div className="status">Pending</div>
                                </div>

                            </div>
                        </div>

                        <div className="">
                            <button className="btn btnOutline" onClick={() => setIsViewTracking(false)}><i className="icofont-arrow-left"></i> <span>Back</span></button>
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
                    <div className="table-responsive">
                        <table className="table table-bordered table-hover table-sm align-middle mb-2">
                            <thead className="table-light">
                                <tr>
                                    <th>Booking No.</th>
                                    <th>Surgery</th>
                                    <th>Surgery Date</th>
                                    <th>Current Status</th>
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr onClick={() => setIsViewTracking(true)} style={{ cursor: "pointer" }}>
                                    <td>OT/26-27/11</td>
                                    <td>Ear Syringing</td>
                                    <td>08/11/2026</td>
                                    <td>In Recovery</td>
                                    <td className="text-center">
                                        <button type="button" className="btn btn-outline-primary btn-sm">View Tracking</button>
                                    </td>
                                </tr>

                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    )
}

export default SurgeryRequestTrackingTab;