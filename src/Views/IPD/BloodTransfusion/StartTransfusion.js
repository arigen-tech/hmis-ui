const StartTransfusion = ({onClickBack}) => {
    return (
        <>
            <div className="subTitle">
                <div className="d-flex align-items-center gap-2">
                    <button className="btn btn-sm btn-outline-primary btnBack" title="Back" onClick={onClickBack}><i className="icofont-arrow-left"></i></button>
                    <h4>Start Blood Transfusion</h4>
                </div>
            </div>

            <section className="patient-card ">
                <div className="patient-header">
                    <h4 className="mb-0">Blood Unit Details</h4>
                </div>

                <div className="details-grid grid-col-3">
                    <div className="detail-item">
                        <span className="detail-label">Request No.</span>
                        <span className="detail-value">BRQ/26-27/22</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Blood Bag No.</span>
                        <span className="detail-value">BB-1021</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Component</span>
                        <span className="detail-value">PRBC</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Blood Group</span>
                        <span className="detail-value">B+</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Expiry Date</span>
                        <span className="detail-value">28/12/2026</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Compatibility</span>
                        <span className="detail-value">Verified by Blood Bank</span>
                    </div>
                </div>
            </section>

            <div className="mb-4">
                <div className="subTitle mb-2">
                    <h4>Pre-transfusion Verification</h4>
                </div>
                <div className="d-flex flex-column gap-2">
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Patient identity verified</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Blood bag number verified</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Patient and component compatibility verified</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Crossmatch / compatibility report verified, as applicable</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Expiry and bag integrity verified</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Transfusion consent verified</span>
                    </label>
                    <label className="form-check-label fw-normal gap-2">
                        <input type="radio" className="form-check-input me-1" name="reason" value="" /> <span>Doctor's transfusion order verified</span>
                    </label>
                </div>
            </div>

            <div className="mb-4">
                <div className="subTitle">
                    <h4>Baseline Vitals</h4>
                </div>

                <div className="grid grid-col-5">
                    <div className="">
                        <label className="form-label">Temperature ("F) <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="98.6" />
                    </div>
                    <div className="">
                        <label className="form-label">Pulse (bpm) * <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="82" />
                    </div>
                    <div className="">
                        <label className="form-label">BP (mmHg) <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="120/80" />
                    </div>
                    <div className="">
                        <label className="form-label">Respiratory Rate <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="18" />
                    </div>
                    <div className="">
                        <label className="form-label">SpO2 (%) <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="98" />
                    </div>
                </div>
            </div>

            <div className="">
                <div className="subTitle">
                    <h4>Transfusion Details</h4>
                </div>

                <div className="row">
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Start Date <span className="text-danger">*</span></label>
                        <input type="date" className="form-control" placeholder="" />
                    </div>
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Start Time <span className="text-danger">*</span></label>
                        <input type="time" className="form-control" placeholder="" />
                    </div>
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Administered By <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="Select nursing staff" />
                    </div>
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Verified By <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="Select verifying staff" />
                    </div>
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Prescribed Rate (mL/hr)</label>
                        <input type="text" className="form-control" placeholder="Enter prescribed rate" />
                    </div>
                    <div className="col-md-3 mb-3">
                        <label className="form-label">Prescribing Doctor</label>
                        <input type="text" className="form-control" placeholder="Select doctor" />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label">Remarks</label>
                        <textarea className="form-control" placeholder="Enter remarks"></textarea>
                    </div>
                </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={onClickBack}>Cancel</button>
                <button type="button" className="btn btn-primary">Start Transfusion</button>
            </div>

        </>
    )
}

export default StartTransfusion;