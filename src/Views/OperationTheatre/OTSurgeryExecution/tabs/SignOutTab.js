
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const formatCurrency = (amount, minFractionDigits = 0) =>
    Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: minFractionDigits,
        maximumFractionDigits: 2,
    });

const SignOutTab = ({
    anaesthesia = {},
    getLoggedInUserName,
    handleSaveSignOut,
    handleSignOutChange,
    handleSignOutChecklistAnswerChange,
    isSelectedPatientAnesthesiaRequired = true,
    isSelectedPatientPacPending = false,
    loadingSignOutChecklist = false,
    savingTab = null,
    selectedPatient = null,
    signOut = {},
    signOutChecklistAnswers = {},
    signOutChecklistItems = [],
    signOutMeta = {},
}) => {
    const resolvedUserName =
        (getLoggedInUserName && getLoggedInUserName()) ||
        sessionStorage.getItem("loggedInUserName") ||
        localStorage.getItem("loggedInUserName") ||
        sessionStorage.getItem("userName") ||
        localStorage.getItem("userName") ||
        sessionStorage.getItem("username") ||
        localStorage.getItem("username") ||
        "-";
    const currentDateTimeDisplay = formatDateTimeForDisplay(new Date(), "-");
    const signOutVerifiedByDisplay = signOutMeta?.signoutVerifiedBy || resolvedUserName;
    const signOutVerifiedDateDisplay = signOutMeta?.signoutVerifiedDatetime
        ? formatDateTimeForDisplay(signOutMeta.signoutVerifiedDatetime, "-")
        : currentDateTimeDisplay;
    const finalizedByDisplay = signOutMeta?.finalizedBy || resolvedUserName;
    const finalizedDateDisplay = signOutMeta?.finalizedDatetime
        ? formatDateTimeForDisplay(signOutMeta.finalizedDatetime, "-")
        : currentDateTimeDisplay;

    const totalChecklistCount = signOutChecklistItems.length;
    const verifiedChecklistCount = signOutChecklistItems.filter((item) =>
        Boolean(signOutChecklistAnswers[item.checklistId])
    ).length;
    const isSignOutFinalized =
        String(signOutMeta?.checklistStatus || "").toUpperCase() === "S";
    const isChecklistDisabled = isSelectedPatientPacPending || isSignOutFinalized;

    const surgeryCharges =
        Array.isArray(selectedPatient?.surgeries) && selectedPatient.surgeries.length > 0
            ? selectedPatient.surgeries.reduce(
                  (sum, s) => sum + (Number(s?.surgeryPrice) || 0),
                  0
              )
            : Number(selectedPatient?.surgeryPrice) || 0;
    const anaesthesiaCharges = isSelectedPatientAnesthesiaRequired
        ? Number(anaesthesia?.anaesthesiaTypePrice) || 0
        : 0;
    const otCharges = Number(selectedPatient?.otTypePrice) || 0;
    const assistantSurgeonCharges = 0;

    const chargeRows = [
        { sNo: 1, serviceName: "Surgery Charges", qty: 1, rate: surgeryCharges },
        { sNo: 2, serviceName: "Anaesthesia Charges", qty: 1, rate: anaesthesiaCharges },
        { sNo: 3, serviceName: "OT Charges", qty: 1, rate: otCharges },
        { sNo: 4, serviceName: "Assistant Surgeon Charges", qty: 1, rate: assistantSurgeonCharges },
    ].map((row) => ({ ...row, amount: row.qty * row.rate }));

    const totalSurgeryCharges = chargeRows.reduce((sum, row) => sum + row.amount, 0);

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
                                    <th>Verification</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loadingSignOutChecklist ? (
                                    <tr>
                                        <td colSpan="2" className="text-center text-muted py-3">
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            ></span>
                                            Loading checklist items...
                                        </td>
                                    </tr>
                                ) : signOutChecklistItems.length > 0 ? (
                                    signOutChecklistItems.map((item) => {
                                        const options = item.allowNa
                                            ? [
                                                { label: "Yes", value: "YES" },
                                                { label: "No", value: "NO" },
                                                { label: "NA", value: "NA" },
                                            ]
                                            : [
                                                { label: "Yes", value: "YES" },
                                                { label: "No", value: "NO" },
                                            ];

                                        return (
                                            <tr key={item.checklistId}>
                                                <td>
                                                    {item.checklistName}
                                                    {item.isMandatory && <span className="text-danger"> *</span>}
                                                </td>
                                                <td>
                                                    <div className="radio-options d-flex gap-4">
                                                        {options.map((opt) => (
                                                            <label className="radioLabel" key={opt.value}>
                                                                <input
                                                                    type="radio"
                                                                    name={`signout_checklist_${item.checklistId}`}
                                                                    value={opt.value}
                                                                    checked={signOutChecklistAnswers[item.checklistId] === opt.value}
                                                                    onChange={() =>
                                                                        handleSignOutChecklistAnswerChange?.(
                                                                            item.checklistId,
                                                                            opt.value
                                                                        )
                                                                    }
                                                                    disabled={isChecklistDisabled}
                                                                />
                                                                <span>{opt.label}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="2" className="text-center text-muted py-3">
                                            No checklist items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="row mb-2">
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Sign Out Remarks</label>
                            <textarea
                                className="form-control"
                                rows="2"
                                placeholder="Enter surgical sign out remarks"
                                value={signOut?.signoutRemarks ?? ""}
                                onChange={(e) =>
                                    handleSignOutChange?.("signoutRemarks", e.target.value)
                                }
                                disabled={isChecklistDisabled || Boolean(savingTab)}
                            />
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
                                {chargeRows.map((row) => (
                                    <tr key={row.sNo}>
                                        <td className="text-center">{row.sNo}</td>
                                        <td>{row.serviceName}</td>
                                        <td className="text-center">{row.qty}</td>
                                        <td className="text-end">{formatCurrency(row.rate)}</td>
                                        <td className="text-end">{formatCurrency(row.amount)}</td>
                                    </tr>
                                ))}
                                <tr>
                                    <td colSpan="5">
                                        <div className="totalAmountText">
                                            <span>Total Surgery Charges</span>
                                            <span className="text-success fw-bold">
                                                ₹{formatCurrency(totalSurgeryCharges, 2)}
                                            </span>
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
                        <input type="text" className="form-control" value={signOutVerifiedByDisplay} readOnly />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Sign Out Date & Time <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" value={signOutVerifiedDateDisplay} readOnly />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Finalized By</label>
                        <input type="text" className="form-control" value={finalizedByDisplay} readOnly />
                    </div>
                    <div className="col-md-3 mb-2">
                        <label className="form-label fw-bold">Finalization Date & Time</label>
                        <input type="text" className="form-control" value={finalizedDateDisplay} readOnly />
                    </div>
                </div>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
                    <div className="verifyText"><span>{verifiedChecklistCount} of {totalChecklistCount} checklist items verified</span></div>
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => handleSaveSignOut?.(true)}
                            disabled={isChecklistDisabled || Boolean(savingTab)}
                            title={
                                isSelectedPatientPacPending
                                    ? "PAC Clearance is pending. Cannot save data."
                                    : isSignOutFinalized
                                      ? "Surgical Sign-Out is already finalized."
                                      : ""
                            }
                        >
                            {savingTab === "signoutDraft" ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                        aria-hidden="true"
                                    ></span>
                                    Saving Draft...
                                </>
                            ) : (
                                <>
                                    <i className="fa fa-save me-1"></i> Save Draft
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleSaveSignOut?.(false)}
                            disabled={isChecklistDisabled || Boolean(savingTab)}
                            title={
                                isSelectedPatientPacPending
                                    ? "PAC Clearance is pending. Cannot finalize surgery."
                                    : isSignOutFinalized
                                      ? "Surgical Sign-Out is already finalized."
                                      : ""
                            }
                        >
                            {savingTab === "signout" ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                        aria-hidden="true"
                                    ></span>
                                    Finalizing...
                                </>
                            ) : (
                                <>
                                    <i className="fa fa-check-circle me-1"></i> Finalize Surgery & Post Charges
                                </>
                            )}
                        </button>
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