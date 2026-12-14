
const SignOutTab = () => {
    return (
        <>
            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Surgical Sign Out Checklist</h4>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-bordered table-sm align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Checklist Item</th>
                                    <th>Verification<span className="text-danger">*</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Name of the procedure performed confirmed</td>
                                    <td>
                                        <div className="radio-options d-flex gap-4">
                                            <label className="radioLabel">
                                                <input type="radio" name="confirmed" value="" />
                                                <span>Yes</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="confirmed" value="" />
                                                <span >No</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Instrument, sponge and needle counts verified</td>
                                    <td>
                                        <div className="radio-options d-flex gap-4">
                                            <label className="radioLabel">
                                                <input type="radio" name="verified" value="" />
                                                <span>Yes</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="verified" value="" />
                                                <span >No</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="verified" value="" />
                                                <span >NA</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Specimen collected and labelling verified</td>
                                    <td>
                                        <div className="radio-options d-flex gap-4">
                                            <label className="radioLabel">
                                                <input type="radio" name="collected" value="" />
                                                <span>Yes</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="collected" value="" />
                                                <span >No</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="collected" value="" />
                                                <span >NA</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Equipment issues reviewed and documented</td>
                                    <td>
                                        <div className="radio-options d-flex gap-4">
                                            <label className="radioLabel">
                                                <input type="radio" name="documented" value="" />
                                                <span>Yes</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="documented" value="" />
                                                <span >No</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Post-operative recovery concerns discussed by surgical team</td>
                                    <td>
                                        <div className="radio-options d-flex gap-4">
                                            <label className="radioLabel">
                                                <input type="radio" name="discussed" value="" />
                                                <span>Yes</span>
                                            </label>
                                            <label className="radioLabel">
                                                <input type="radio" name="discussed" value="" />
                                                <span >No</span>
                                            </label>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="row mb-2">
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Sign Out Remarks</label>
                            <textarea className="form-control" rows="2" placeholder="Enter surgical sign out remarks"></textarea>
                        </div>
                    </div>
                </div>

            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Surgery & OT Charges</h4>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-bordered table-sm align-middle mb-2">
                            <thead className="table-light">
                                <tr>
                                    <th className="text-center" style={{ width: "60px" }}>S.No.</th>
                                    <th>Service Name</th>
                                    <th className="text-center">Qty.</th>
                                    <th className="text-end">Rate (₹)</th>
                                    <th className="text-end">Amount (₹)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="text-center">1</td>
                                    <td>Surgery Charges</td>
                                    <td className="text-center">1</td>
                                    <td className="text-end">25,000</td>
                                    <td className="text-end">25,000</td>
                                </tr>
                                <tr>
                                    <td className="text-center">2</td>
                                    <td>Anaesthesia Charges</td>
                                    <td className="text-center">1</td>
                                    <td className="text-end">5,000</td>
                                    <td className="text-end">5,000</td>
                                </tr>
                                <tr>
                                    <td className="text-center">3</td>
                                    <td>OT Charges</td>
                                    <td className="text-center">1</td>
                                    <td className="text-end">4,000</td>
                                    <td className="text-end">4,000</td>
                                </tr>
                                <tr>
                                    <td className="text-center">4</td>
                                    <td>Assistant Surgeon Charges</td>
                                    <td className="text-center">1</td>
                                    <td className="text-end">2,000</td>
                                    <td className="text-end">2,000</td>
                                </tr>
                                <tr>
                                    <td colSpan="5">
                                        <div className="totalAmountText">
                                            <span>Total Surgery Charges</span>
                                            <span className="text-success fw-bold">₹36,000.00</span>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="text-muted mb-0" style={{fontSize:"12px"}}>Charges are populated from the applicable surgery pricing and package configuration.</p>
                </div>
            </div>

            <div className="card mb-3">
                <div className="subTitle mb-0">
                    <h4>Finalization Details</h4>
                </div>

                <div className="card-body">
                    <div className="row">
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Sign Out Verified By <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" value="Logged-in Authorized Staff" />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Sign Out Date & Time <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" value="13/12/2026 12:10 PM" />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Finalized By</label>
                        <input type="text" className="form-control" value="Logged-in Authorized Staff" />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Finalization Date & Time</label>
                        <input type="text" className="form-control" value="System Generated" />
                    </div>
                </div>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
                    <div className="verifyText"><span>0 of 5 checklist items verified</span></div>
                    <div className="d-flex gap-2">
                        <button type="button" className="btn btn-secondary">Save Draft</button>
                        <button type="button" className="btn btn-primary">Finalize Surgery & Post Charges</button>
                    </div>
                </div>


            <style>
                {`
                    .radio-options .radioLabel span {
                        font-weight:500 !important;
                    }
                    .totalAmountText {
                        display: flex;
                        justify-content: space-between;
                        font-size: 14px;
                        font-weight: 600;
                    }
                    .verifyText{
                        font-size:12px;
                        color: rgb(0 0 0/0.60);
                        font-weight: 600;
                    }
        `}
            </style>

        </>
    )
}

export default SignOutTab;