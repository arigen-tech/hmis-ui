const ViewTransfusionDetails = ({ onClickBack }) => {
    return (
        <>
            <div className="subTitle">
                <div className="d-flex align-items-center gap-2">
                    <button className="btn btn-sm btn-outline-primary btnBack" title="Back" onClick={onClickBack}><i className="icofont-arrow-left"></i></button>
                    <h4>Transfusion Completion & Charges</h4>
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
                        <span className="detail-value">Packed Red Blood Cells</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Blood Group</span>
                        <span className="detail-value">B+</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Unit Volume</span>
                        <span className="detail-value">300 mL</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Administered By</span>
                        <span className="detail-value">Staff Nurse</span>
                    </div>
                </div>
            </section>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Transfusion Completion Details</h4>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Start Date & Time</label>
                            <input type="text" className="form-control" placeholder="12/12/2026 10:00 AM" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Completion Date & Time <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="12/12/2026 12:00 PM" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Volume Transfused (mL) <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="300" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Completed By</label>
                            <input type="text" className="form-control" placeholder="Logged-in Nursing Staff" />
                        </div>
                        <div className="col-md-12 mb-3">
                            <div className="">
                                <p className="text-success fw-semibold mb-0" style={{ fontSize: "14px" }}>
                                    <i class="icofont-check-circled me-1" style={{ fontSize: "16px" }}></i>
                                    <span>Post-transfusion observation recorded at 12:00 PM</span>
                                </p>
                            </div>
                        </div>

                        <div className="col-md-12 mb-2">
                            <label className="form-label">Remarks</label>
                            <textarea className="form-control" placeholder="Enter completion remarks, if any"></textarea>

                        </div>
                    </div>
                </div>

            </div>

            <div className="card mb-3">
                <div className="subTitle mb-0">
                    <h4>Blood Bank Charges</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>Service Name</th>
                                <th className="text-end">Qty</th>
                                <th className="text-end">Rate (₹)</th>
                                <th className="text-end">Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Blood Component Processing</td>
                                <td className="text-end">1</td>
                                <td className="text-end">1,100.00</td>
                                <td className="text-end">1,100.00</td>
                            </tr>
                            <tr>
                                <td>Blood Grouping</td>
                                <td className="text-end">1</td>
                                <td className="text-end">150.00</td>
                                <td className="text-end">150.00</td>
                            </tr>
                            <tr>
                                <td>Crossmatching</td>
                                <td className="text-end">1</td>
                                <td className="text-end">300.00</td>
                                <td className="text-end">300.00</td>
                            </tr>
                            <tr>
                                <td colspan="4">
                                    <div className="d-flex justify-content-between">
                                        <span className="fw-bold">Subtotal</span>
                                        <span className="fw-bold">1,550.00</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Transfusion Charges</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>Service Name</th>
                                <th className="text-end">Qty</th>
                                <th className="text-end">Rate (₹)</th>
                                <th className="text-end">Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Blood Transfusion Administration</td>
                                <td className="text-end">1</td>
                                <td className="text-end">500.00</td>
                                <td className="text-end">500.00</td>
                            </tr>
                            <tr>
                                <td colspan="4">
                                    <div className="d-flex justify-content-between">
                                        <span className="fw-bold">Subtotal</span>
                                        <span className="fw-bold">500.00</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mb-4 fw-semibold" style={{ fontSize: "14px" }}>
                <div className="d-flex justify-content-between mb-2">
                    <span className="">Blood Bank Charges</span>
                    <span className="">₹1,550.00</span>
                </div>
                <div className="d-flex justify-content-between">
                    <span className="">Transfusion Charges</span>
                    <span className="">₹500.00</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                    <span className="fw-bold">Total Charges to be Posted</span>
                    <span className="fw-bold text-success" style={{ fontSize: "16px" }}>₹2,050.00</span>
                </div>
                <hr />
            </div>

            <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={onClickBack}>Cancel</button>
                <button type="button" className="btn btn-primary">Complete Transfusion & Post Charges</button>
            </div>

        </>
    )
}

export default ViewTransfusionDetails;