import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import {
    POST_OPERATIVE_RECOVERY,
    POST_RECOVERY_VITALS,
} from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const formatActiveBleeding = (flag) => {
    const code = String(flag || "").trim().toUpperCase();
    if (code === "Y" || code === "YES") return "Yes";
    if (code === "N" || code === "NO") return "No";
    return "-";
};

const RecoveryViewTab = ({ otSurgeryExecutionId, selectedSurgery }) => {
    const executionId =
        otSurgeryExecutionId ?? selectedSurgery?.otSurgeryExecutionId;
    const [loading, setLoading] = useState(false);
    const [vitalsList, setVitalsList] = useState([]);
    const [recoveryData, setRecoveryData] = useState(null);

    useEffect(() => {
        let isMounted = true;
        if (!executionId) {
            setVitalsList([]);
            setRecoveryData(null);
            return () => {
                isMounted = false;
            };
        }

        const fetchRecoveryDetails = async () => {
            setLoading(true);
            const [vitalsResult, recoveryResult] = await Promise.allSettled([
                getRequest(`${POST_RECOVERY_VITALS}/${executionId}`),
                getRequest(
                    `${POST_OPERATIVE_RECOVERY}?otSurgeryExecutionId=${executionId}`
                ),
            ]);

            if (!isMounted) return;

            if (vitalsResult.status === "fulfilled") {
                const resp = vitalsResult.value?.response;
                const list = Array.isArray(resp)
                    ? resp
                    : Array.isArray(resp?.content)
                      ? resp.content
                      : [];
                setVitalsList(list);
            } else {
                if (vitalsResult.reason?.status !== 404) {
                    console.error(
                        "Error fetching post-operative recovery vitals:",
                        vitalsResult.reason
                    );
                }
                setVitalsList([]);
            }

            if (recoveryResult.status === "fulfilled") {
                setRecoveryData(recoveryResult.value?.response || null);
            } else {
                if (recoveryResult.reason?.status !== 404) {
                    console.error(
                        "Error fetching post-operative recovery details:",
                        recoveryResult.reason
                    );
                }
                setRecoveryData(null);
            }

            setLoading(false);
        };

        fetchRecoveryDetails();
        return () => {
            isMounted = false;
        };
    }, [executionId]);

    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Post-Operative Recovery</h4>
                </div>
                <div className="table-responsive mb-3">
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
                                <th>Oxygen Support</th>
                                <th>Notes</th>
                                <th>Recorded By</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="11" className="text-center py-3 text-muted">
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            role="status"
                                            aria-hidden="true"
                                        ></span>
                                        Loading recovery observations...
                                    </td>
                                </tr>
                            ) : vitalsList.length > 0 ? (
                                vitalsList.map((item, idx) => {
                                    const bpDisplay =
                                        item.bpSystolic !== null &&
                                        item.bpSystolic !== undefined &&
                                        item.bpDiastolic !== null &&
                                        item.bpDiastolic !== undefined
                                            ? `${item.bpSystolic}/${item.bpDiastolic}`
                                            : "-";

                                    return (
                                        <tr key={item.ipVitalsId ?? idx}>
                                            <td>
                                                {formatDateTimeForDisplay(
                                                    item.observationDatetime,
                                                    "-"
                                                )}
                                            </td>
                                            <td>{bpDisplay}</td>
                                            <td className="text-center">{item.pulse ?? "-"}</td>
                                            <td className="text-center">
                                                {item.respiration ?? "-"}
                                            </td>
                                            <td className="text-center">
                                                {item.spo2 !== null && item.spo2 !== undefined
                                                    ? `${item.spo2}%`
                                                    : "-"}
                                            </td>
                                            <td className="text-center">
                                                {item.temperature ?? "-"}
                                            </td>
                                            <td className="text-center">
                                                {item.painScore ?? "-"}
                                            </td>
                                            <td>{item.consciousness || "-"}</td>
                                            <td>{item.oxygenSupport || "-"}</td>
                                            <td>{item.notes || "-"}</td>
                                            <td>{item.recordedBy || "-"}</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="11" className="text-center py-3 text-muted">
                                        No recovery observations recorded.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {loading ? null : !recoveryData ? (
                    <div className="text-center py-3 text-muted">
                        No post-operative recovery assessment recorded.
                    </div>
                ) : (
                    <>
                        <section className="patient-card ">
                            <div className="details-grid grid-col-4">
                                <div className="detail-item">
                                    <span className="detail-label">Received Date & Time</span>
                                    <span className="detail-value">
                                        {formatDateTimeForDisplay(
                                            recoveryData.receivedDatetime,
                                            "-"
                                        )}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Received By</span>
                                    <span className="detail-value">
                                        {recoveryData.receivedBy || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Airway Status</span>
                                    <span className="detail-value">
                                        {recoveryData.airwayStatus || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Oxygen Support</span>
                                    <span className="detail-value">
                                        {recoveryData.oxygenSupport || "-"}
                                    </span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Nausea / Vomiting</span>
                                    <span className="detail-value">
                                        {recoveryData.nauseaVomiting || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Active Bleeding</span>
                                    <span className="detail-value">
                                        {formatActiveBleeding(recoveryData.activeBleeding)}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Consciousness</span>
                                    <span className="detail-value">
                                        {recoveryData.consciousness || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Aldrete Score</span>
                                    <span className="detail-value">
                                        {recoveryData.aldreteScore !== null &&
                                        recoveryData.aldreteScore !== undefined
                                            ? `${recoveryData.aldreteScore}/10`
                                            : "-"}
                                    </span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Transfer Clearance</span>
                                    <span className="detail-value">
                                        {recoveryData.clearanceStatus || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Cleared By</span>
                                    <span className="detail-value">
                                        {recoveryData.clearedBy || "-"}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Clearance Time</span>
                                    <span className="detail-value">
                                        {formatDateTimeForDisplay(
                                            recoveryData.clearanceDatetime,
                                            "-"
                                        )}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Recovery Status</span>
                                    <span className="detail-value">
                                        {recoveryData.statusName || "-"}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <div className="row mt-3">
                            <div className="col-md-6 mb-2">
                                <label className="form-label">Receiving Remarks</label>
                                <textarea
                                    className="form-control"
                                    rows="2"
                                    readOnly
                                    value={recoveryData.receivingRemarks || ""}
                                    placeholder="-"
                                ></textarea>
                            </div>
                            <div className="col-md-6 mb-2">
                                <label className="form-label">Assessment Remarks</label>
                                <textarea
                                    className="form-control"
                                    rows="2"
                                    readOnly
                                    value={recoveryData.assessmentRemarks || ""}
                                    placeholder="-"
                                ></textarea>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

export default RecoveryViewTab;