import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import { MAS_OT_CHECKLIST, SURGERY_SIGNOUT } from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const getVerificationBadge = (verificationStatus) => {
    const code = String(verificationStatus || "").trim().toUpperCase();
    if (code === "YES") {
        return <span className="badge bg-success">Yes</span>;
    }
    if (code === "NO") {
        return <span className="badge bg-danger">No</span>;
    }
    if (code === "NA") {
        return <span className="badge bg-secondary">N/A</span>;
    }
    return <span className="badge bg-warning text-dark">Pending</span>;
};

const SignOutViewTab = ({ otBookingId, selectedSurgery }) => {
    const bookingId = otBookingId ?? selectedSurgery?.otBookingId ?? selectedSurgery?.id;
    const [loading, setLoading] = useState(false);
    const [signOutData, setSignOutData] = useState(null);
    const [checklistMaster, setChecklistMaster] = useState([]);

    useEffect(() => {
        let isMounted = true;
        if (!bookingId) {
            setSignOutData(null);
            return () => {
                isMounted = false;
            };
        }

        const fetchSignOutDetails = async () => {
            setLoading(true);
            const [signOutRes, masterRes] = await Promise.allSettled([
                getRequest(`${SURGERY_SIGNOUT}/${bookingId}`),
                getRequest(`${MAS_OT_CHECKLIST}/getAll/1?checklistStage=POST_OP`),
            ]);

            if (!isMounted) return;

            if (signOutRes.status === "fulfilled") {
                setSignOutData(signOutRes.value?.response || null);
            } else {
                if (signOutRes.reason?.status !== 404) {
                    console.error("Error fetching surgery sign-out details:", signOutRes.reason);
                }
                setSignOutData(null);
            }

            if (masterRes.status === "fulfilled") {
                const rawList = Array.isArray(masterRes.value?.response)
                    ? masterRes.value.response
                    : Array.isArray(masterRes.value?.response?.content)
                      ? masterRes.value.response.content
                      : [];
                const activeSorted = rawList
                    .filter((item) => String(item.status || "Y").toUpperCase() === "Y")
                    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
                setChecklistMaster(activeSorted);
            } else {
                setChecklistMaster([]);
            }

            setLoading(false);
        };

        fetchSignOutDetails();
        return () => {
            isMounted = false;
        };
    }, [bookingId]);

    const savedItems = Array.isArray(signOutData?.items) ? signOutData.items : [];
    const savedMap = new Map();
    savedItems.forEach((item) => {
        if (item?.checklistId !== undefined && item?.checklistId !== null) {
            savedMap.set(item.checklistId, item);
        }
    });

    const mergedChecklistRows = [];
    const seenIds = new Set();
    checklistMaster.forEach((m) => {
        const saved = savedMap.get(m.checklistId);
        mergedChecklistRows.push({
            checklistId: m.checklistId,
            checklistName: m.checklistName || saved?.checklistName || "-",
            verificationStatus: saved?.verificationStatus || null,
            remarks: saved?.remarks || "",
        });
        seenIds.add(m.checklistId);
    });
    savedItems.forEach((s) => {
        if (!seenIds.has(s.checklistId)) {
            mergedChecklistRows.push({
                checklistId: s.checklistId,
                checklistName: s.checklistName || "-",
                verificationStatus: s.verificationStatus || null,
                remarks: s.remarks || "",
            });
        }
    });

    const additionalSurgeries = Array.isArray(signOutData?.additionalSurgeries)
        ? signOutData.additionalSurgeries
        : Array.isArray(signOutData?.additionalSurgeryDetails)
          ? signOutData.additionalSurgeryDetails
          : [];

    const isChargesPosted =
        String(signOutData?.status || "").trim().toUpperCase() === "Y" ||
        String(signOutData?.checklistStatus || "").trim().toUpperCase() === "S";

    const surgeryStatusCode = String(selectedSurgery?.statusCode || "").trim().toUpperCase();
    const surgeryOutcomeLabel =
        signOutData?.executionStatus ||
        (surgeryStatusCode === "PATIENT_TRANSFERRED"
            ? "Completed"
            : selectedSurgery?.statusName || "-");

    return (
        <>
            <div className="subTitle">
                <h4>Surgery Finalization & Sign Out</h4>
            </div>

            {loading ? (
                <div className="text-center py-4 text-muted">
                    <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                    ></span>
                    Loading sign-out details...
                </div>
            ) : !signOutData && mergedChecklistRows.length === 0 ? (
                <div className="text-center py-4 text-muted">
                    No sign-out details recorded for this surgery.
                </div>
            ) : (
                <>
                    {mergedChecklistRows.length > 0 && (
                        <div className="table-responsive mb-3">
                            <table className="table table-bordered table-sm align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{ width: "60px" }} className="text-center">#</th>
                                        <th>Checklist Item</th>
                                        <th style={{ width: "130px" }} className="text-center">Verification</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {mergedChecklistRows.map((item, idx) => (
                                        <tr key={item.checklistId ?? idx}>
                                            <td className="text-center">{idx + 1}</td>
                                            <td>{item.checklistName}</td>
                                            <td className="text-center">
                                                {getVerificationBadge(item.verificationStatus)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <section className="patient-card mb-3">
                        <div className="details-grid grid-col-4">
                            <div className="detail-item">
                                <span className="detail-label">Sign Out Verified By</span>
                                <span className="detail-value">
                                    {signOutData?.signoutVerifiedBy || "-"}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Sign Out Date & Time</span>
                                <span className="detail-value">
                                    {formatDateTimeForDisplay(
                                        signOutData?.signoutVerifiedDatetime,
                                        "-"
                                    )}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Finalized By</span>
                                <span className="detail-value">
                                    {signOutData?.finalizedBy || "-"}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Finalized Date & Time</span>
                                <span className="detail-value">
                                    {formatDateTimeForDisplay(
                                        signOutData?.finalizedDatetime,
                                        "-"
                                    )}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Surgery Status</span>
                                <span className="detail-value">
                                    <span className="badgeCustom badge bg-success" style={{ fontSize: "12px" }}>
                                        {surgeryOutcomeLabel}
                                    </span>
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Billing Status</span>
                                <span className="detail-value">
                                    {isChargesPosted ? "Charges Posted" : "Pending"}
                                </span>
                            </div>
                        </div>
                    </section>

                    {additionalSurgeries.length > 0 && (
                        <div className="mb-3">
                            <h6 className="fw-bold mb-2">Additional Surgeries</h6>
                            <div className="table-responsive">
                                <table className="table table-bordered table-sm align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th style={{ width: "60px" }} className="text-center">#</th>
                                            <th>Surgery Name</th>
                                            <th>Surgery Type</th>
                                            <th>Level</th>
                                            <th className="text-end" style={{ width: "140px" }}>Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {additionalSurgeries.map((surg, idx) => (
                                            <tr key={surg.surgeryId ?? idx}>
                                                <td className="text-center">{idx + 1}</td>
                                                <td>{surg.surgeryName || "-"}</td>
                                                <td>{surg.surgeryTypeName || "-"}</td>
                                                <td>{surg.surgeryLevel || "-"}</td>
                                                <td className="text-end">
                                                    {Number(surg.amount ?? surg.surgeryPrice ?? 0).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="row">
                        <div className="col-md-6 mb-2">
                            <label className="form-label">Sign Out Remarks</label>
                            <textarea
                                className="form-control"
                                rows="2"
                                readOnly
                                value={signOutData?.signoutRemarks || ""}
                                placeholder="-"
                            ></textarea>
                        </div>
                        {(signOutData?.additionalSurgeryRemark || additionalSurgeries.length > 0) && (
                            <div className="col-md-6 mb-2">
                                <label className="form-label">Additional Surgery Remarks</label>
                                <textarea
                                    className="form-control"
                                    rows="2"
                                    readOnly
                                    value={signOutData?.additionalSurgeryRemark || ""}
                                    placeholder="-"
                                ></textarea>
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    );
};

export default SignOutViewTab;