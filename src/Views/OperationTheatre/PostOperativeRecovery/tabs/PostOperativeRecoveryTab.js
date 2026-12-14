import { useState } from "react";

const PostOperativeRecoveryTab = ({setOperativeRecovery}) => {
    const [addObservation, setAddObservation] = useState(false);
  return (
    <>
            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Room Admission</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Room <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="Recovery Room 1" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Bed <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="REC-01" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Date <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="13/12/26" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Time <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="12:15 PM" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received By</label>
                            <input type="text" className="form-control" placeholder="Logged-in Nurse" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Handover Given By <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="OT Nurse" />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Receiving Remarks</label>
                            <textarea className="form-control" placeholder="Enter patient condition at the time of receiving"></textarea>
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
                            <textarea className="form-control" placeholder="Monitor vitals, surgical site and dressing. Follow prescribed medication orders." readOnly ></textarea>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Anaesthetist Instructions</label>
                            <textarea className="form-control" placeholder="Monitor oxygen saturation, respiratory status and level of consciousness." readOnly></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Observations</h4>
                    <button className="btn btn-primary btn-sm" onClick={() => setAddObservation(true)}>+ Add Observation</button>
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
                                <tr style={{ cursor: "pointer" }}>
                                    <td>12:15 PM</td>
                                    <td>120/80</td>
                                    <td className="text-center">82</td>
                                    <td className="text-center">18</td>
                                    <td className="text-center">98%</td>
                                    <td className="text-center">98.6</td>
                                    <td>4</td>
                                    <td>Drowsy</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                                <tr style={{ cursor: "pointer" }}>
                                    <td>12:30 PM</td>
                                    <td>118/78</td>
                                    <td className="text-center">80</td>
                                    <td className="text-center">18</td>
                                    <td className="text-center">98%</td>
                                    <td className="text-center">98.6</td>
                                    <td>3</td>
                                    <td>Responding</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                                <tr style={{ cursor: "pointer" }}>
                                    <td>01:00 PM</td>
                                    <td>120/80</td>
                                    <td className="text-center">78</td>
                                    <td className="text-center">16</td>
                                    <td className="text-center">99%</td>
                                    <td className="text-center">98.4</td>
                                    <td>2</td>
                                    <td>Alert</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    {/* <div className="row mb-2">
                        <div className="col-md-6">
                            <label className="form-label">Surgeon Instructions</label>
                            <textarea className="form-control" placeholder="Monitor vitals, surgical site and dressing. Follow prescribed medication orders." readOnly ></textarea>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Anaesthetist Instructions</label>
                            <textarea className="form-control" placeholder="Monitor oxygen saturation, respiratory status and level of consciousness." readOnly></textarea>
                        </div>
                    </div> */}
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
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder=""></option>
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Oxygen Support</label>
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder=""></option>
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Nausea / Vomiting</label>
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder=""></option>
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Active Bleeding</label>
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder=""></option>
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Consciousness</label>
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder=""></option>
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Aldrete Score (0-10)</label>
                            <input type="text" className="form-control" placeholder="Enter score" />
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Status <span className="text-danger">*</span></label>
                            <select class="form-select">
                                <option placeholder="">Select</option>
                                <option placeholder="">Under Observation</option>
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Cleared By <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Date & Time</label>
                            <input type="text" className="form-control" />
                        </div>

                        <div className="col-md-9">
                            <label className="form-label">Receiving Remarks</label>
                            <textarea className="form-control" placeholder="Enter patient condition at the time of receiving"></textarea>
                        </div>
                    </div>

                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center">
                <button class="btn btnOutline" onClick={() => setOperativeRecovery(false)}><i class="icofont-arrow-left"></i> <span>Back to List</span></button>
                <button type="button" className="btn btn-primary">Save Observation</button>
            </div>

    
            {/* ============================= */}
            {/* Add Observation Modal */}
            {addObservation && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h4 className="modal-title">Add Recovery Observation</h4>
                                <button type="button" className="btn-close" onClick={() => setAddObservation(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row mb-2">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Observation Date <span className="text-danger">*</span></label>
                                        <input type="date" className="form-control" placeholder="" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Observation Time <span className="text-danger">*</span></label>
                                        <input type="time" className="form-control" placeholder="" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Recorded By</label>
                                        <input type="text" className="form-control" placeholder="Logged-in Nurse" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Systolic BP (mmHg)</label>
                                        <input type="text" className="form-control" placeholder="120" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Diastolic BP (mmHg)</label>
                                        <input type="text" className="form-control" placeholder="80" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pulse (bpm)</label>
                                        <input type="text" className="form-control" placeholder="82" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Respiratory Rate (/min)</label>
                                        <input type="text" className="form-control" placeholder="18" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">SpO2 (%)</label>
                                        <input type="text" className="form-control" placeholder="98" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Temperature ("F)</label>
                                        <input type="text" className="form-control" placeholder="98.6" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pain Score (0-10)</label>
                                        <input type="text" className="form-control" placeholder="2" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Consciousness</label>
                                        <select class="form-select">
                                            <option placeholder="">Select</option>
                                            <option placeholder=""></option>
                                        </select>
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Oxygen Support</label>
                                        <select class="form-select">
                                            <option placeholder="">Select</option>
                                            <option placeholder=""></option>
                                        </select>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label">Observation Remarks / Interventions</label>
                                        <textarea className="form-control" placeholder="Enter observation remarks and clinical interventions"></textarea>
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

export default PostOperativeRecoveryTab;