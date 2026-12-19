
const PatientTransferTab = ({
    recoveryStatusBadge = null,
    selectedPatient = null,
    setOperativeRecovery,
}) => {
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
                                    {recoveryStatusBadge || (
                                        <span className="badge bg-warning text-dark" style={{ fontSize: "12px" }}>Pending</span>
                                    )}
                                </span>
                            </div>
                        </div>
                    </section>

                    <div className="mb-4">
                        <label className="form-label">Transfer Destination <span className="text-danger">*</span></label>
                        <div className="radio-options d-flex gap-4">
                            <label className="radioLabel">
                                <input type="radio" name="transferType" placeholder="" />
                                <span>Same Ward</span>
                            </label>
                            <label className="radioLabel">
                                <input type="radio" name="transferType" placeholder="" />
                                <span >Another Ward</span>
                            </label>
                            <label className="radioLabel">
                                <input type="radio" name="transferType" placeholder="" />
                                <span >ICU</span>
                            </label>
                        </div>
                    </div>

                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Destination Ward *     <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="ENT Ward" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Destination Bed <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="ENT-05" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Date <span className="text-danger">*</span></label>
                            <input type="date" className="form-control" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Time <span className="text-danger">*</span></label>
                            <input type="time" className="form-control" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transferred By</label>
                            <input type="text" className="form-control" placeholder="Logged-in Nurse" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Accompanied By <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="Select staff" />
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Transfer Mode</label>
                            <select className="form-select">
                                <option placeholder="">Stretcher</option>
                                <option placeholder=""></option>
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Reason for Transfer</label>
                            <textarea className="form-control" placeholder="Enter reason for transfer" ></textarea>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">Handover Instructions / Transfer Remarks</label>
                            <textarea className="form-control" placeholder="Enter patient condition, ongoing care and handover instructions"></textarea>
                        </div>

                    </div>

                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center">
                <button className="btn btnOutline" onClick={() => setOperativeRecovery(false)}><i className="icofont-arrow-left"></i> <span>Back to List</span></button>
                <button type="button" className="btn btn-primary">Confirm Patient Transfer</button>
            </div>
        </>
  )
}

export default PatientTransferTab;