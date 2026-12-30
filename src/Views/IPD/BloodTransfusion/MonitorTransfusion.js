import { useState } from "react";

const MonitorTransfusion = ({ onClickBack }) => {
    const [addObservation, setAddObservation] = useState(false);
    return (
        <>
            <div className="subTitle">
                <div className="d-flex align-items-center gap-2">
                    <button className="btn btn-sm btn-outline-primary btnBack" title="Back" onClick={onClickBack}><i className="icofont-arrow-left"></i></button>
                    <h4>Blood Transfusion Monitoring</h4>
                </div>
                <span className="badge bg-primary">In Progress</span>
            </div>

            <section className="patient-card">
                <div className="details-grid grid-col-3">
                    <div className="detail-item">
                        <span className="detail-label">Blood Bag No.</span>
                        <span className="detail-value">BB-1021</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Component</span>
                        <span className="detail-value">PRBC (B+)</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Start Time</span>
                        <span className="detail-value">10:00 AM</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Administered By</span>
                        <span className="detail-value">Staff Nurse</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Unit Volume</span>
                        <span className="detail-value">300 mL</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transfusion Date</span>
                        <span className="detail-value">12/12/2026</span>
                    </div>
                </div>
            </section>

            <div className="">
                <div className="subTitle">
                    <h4>Pre-transfusion Verification</h4>
                    <button type="button" className="btn btn-success btn-sm" onClick={() => setAddObservation(true)}>+ Add Observation</button>
                </div>

                <div className="table-responsive">
                    <table className="table table-bordered table-sm table-hover">
                        <thead className="table-light">
                            <tr>
                                <th>Time</th>
                                <th>Temp. °F</th>
                                <th>Pulse</th>
                                <th>BP</th>
                                <th>RR</th>
                                <th>SpO2</th>
                                <th>Observation</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>10:00</td>
                                <td>98.6</td>
                                <td>82</td>
                                <td>120/80</td>
                                <td>18</td>
                                <td>98%</td>
                                <td>Baseline</td>
                            </tr>
                            <tr>
                                <td>10:15</td>
                                <td>98.6</td>
                                <td>84</td>
                                <td>122/80</td>
                                <td>18</td>
                                <td>98%</td>
                                <td>Stable</td>
                            </tr>
                            <tr>
                                <td>10:30</td>
                                <td>98.7</td>
                                <td>82</td>
                                <td>120/82</td>
                                <td>18</td>
                                <td>99%</td>
                                <td>Stable</td>
                            </tr>
                            <tr>
                                <td>11:00</td>
                                <td>98.6</td>
                                <td>80</td>
                                <td>120/80</td>
                                <td>18</td>
                                <td>98%</td>
                                <td>Stable</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>

            <div className="d-flex justify-content-between gap-2">
                <button type="button" className="btn btn-secondary" onClick={onClickBack}>Cancel</button>
                <div className="">
                    <button type="button" className="btn btn-danger me-2">Stop Transfusion / Reaction</button>
                    <button type="button" className="btn btn-success">Complete Transfusion</button>
                </div>
            </div>


            {/* ============================= */}
            {/* Add Observation Modal */}
            {addObservation && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h4 className="modal-title">Add Transfusion Observation</h4>
                                <button type="button" className="btn-close" onClick={() => setAddObservation(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row mb-2">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Observation Type <span className="text-danger">*</span></label>
                                        <select className="form-select">
                                            <option placeholder="">Select</option>
                                            <option placeholder="">Post-transfusion</option>
                                        </select>
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Observation Date <span className="text-danger">*</span></label>
                                        <input type="date" className="form-control" placeholder="" />
                                    </div>
                                    <div className="col-md-3 mb-3">
                                        <label className="form-label">Observation Time <span className="text-danger">*</span></label>
                                        <input type="time" className="form-control" placeholder="" />
                                    </div>


                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Temperature (°F)</label>
                                        <input type="text" className="form-control" placeholder="98.6" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pulse (bpm)</label>
                                        <input type="text" className="form-control" placeholder="80" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">BP (mmHg)</label>
                                        <input type="text" className="form-control" placeholder="120/80" />
                                    </div>


                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Respiratory Rate</label>
                                        <input type="text" className="form-control" placeholder="18" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">SpO2 (%)</label>
                                        <input type="text" className="form-control" placeholder="98" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Reaction Observed <span className="text-danger">*</span></label>
                                        <select className="form-select">
                                            <option placeholder="">No</option>
                                            <option placeholder=""></option>
                                        </select>
                                    </div>

                                    <div className="col-md-12  mb-3">
                                        <label className="form-label">Remarks</label>
                                        <textarea className="form-control" placeholder="Transfusion completed. No adverse reaction observed."></textarea>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label">Recorded By</label>
                                        <input type="text" className="form-control" placeholder="Logged-in Nursing Staff" />
                                    </div>

                                </div>
                            </div>
                            <div className="modal-footer justify-content-end gap-2">
                                <button type="button" className="btn btn-secondary" onClick={() => setAddObservation(false)}>Cancel</button>
                                <button type="button" className="btn btn-primary">Save Observation</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}


        </>
    )
}

export default MonitorTransfusion;