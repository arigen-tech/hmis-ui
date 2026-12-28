
import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import {
    MAS_BED,
    MAS_WARDS_GET_BY_ID,
    MAS_WARD_GET_ALL_ACTIVE,
    POST_OPERATIVE_RECOVERY,
    POST_RECOVERY_PATIENT_TRANSFER,
} from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const resolveWardNameById = (wards = [], wardId) => {
    if (!wardId || !Array.isArray(wards)) return "";
    const matched = wards.find((w) => String(w?.wardId) === String(wardId));
    return matched?.wardName ? String(matched.wardName).trim() : "";
};

const resolveBedNumberById = (beds = [], bedId) => {
    if (!bedId || !Array.isArray(beds)) return "";
    const matched = beds.find((b) => String(b?.bedId) === String(bedId));
    return matched?.bedNumber || matched?.bedNo || "";
};

const TransferDetailsViewTab = ({ otSurgeryExecutionId, selectedSurgery }) => {
    const executionId =
        otSurgeryExecutionId ?? selectedSurgery?.otSurgeryExecutionId;
    const [loading, setLoading] = useState(false);
    const [transferData, setTransferData] = useState(null);
    const [recoveryData, setRecoveryData] = useState(null);
    const [wards, setWards] = useState([]);
    const [beds, setBeds] = useState([]);

    useEffect(() => {
        let isMounted = true;
        if (!executionId) {
            setTransferData(null);
            setRecoveryData(null);
            return () => {
                isMounted = false;
            };
        }

        const fetchTransferAndReceiving = async () => {
            setLoading(true);
            const [transferRes, recoveryRes, allWardsRes, icuWardsRes, allBedsRes] =
                await Promise.allSettled([
                    getRequest(
                        `${POST_RECOVERY_PATIENT_TRANSFER}?otSurgeryExecutionId=${executionId}`
                    ),
                    getRequest(
                        `${POST_OPERATIVE_RECOVERY}?otSurgeryExecutionId=${executionId}`
                    ),
                    getRequest(MAS_WARD_GET_ALL_ACTIVE),
                    getRequest(`${MAS_WARDS_GET_BY_ID}/status/Y?categoryName=ICU`),
                    getRequest(`${MAS_BED}/getAll/0`),
                ]);

            if (!isMounted) return;

            if (transferRes.status === "fulfilled") {
                setTransferData(transferRes.value?.response || null);
            } else {
                if (transferRes.reason?.status !== 404) {
                    console.error(
                        "Error fetching patient transfer details:",
                        transferRes.reason
                    );
                }
                setTransferData(null);
            }

            if (recoveryRes.status === "fulfilled") {
                setRecoveryData(recoveryRes.value?.response || null);
            } else {
                if (recoveryRes.reason?.status !== 404) {
                    console.error(
                        "Error fetching post-operative receiving details:",
                        recoveryRes.reason
                    );
                }
                setRecoveryData(null);
            }

            const mergedWards = [];
            [allWardsRes, icuWardsRes].forEach((result) => {
                if (result.status === "fulfilled") {
                    const resp = result.value?.response;
                    const list = Array.isArray(resp)
                        ? resp
                        : Array.isArray(resp?.content)
                          ? resp.content
                          : [];
                    list.forEach((w) => {
                        if (
                            w?.wardId &&
                            !mergedWards.some(
                                (existing) => String(existing.wardId) === String(w.wardId)
                            )
                        ) {
                            mergedWards.push(w);
                        }
                    });
                }
            });
            setWards(mergedWards);

            if (allBedsRes.status === "fulfilled") {
                const resp = allBedsRes.value?.response;
                setBeds(Array.isArray(resp) ? resp : []);
            } else {
                setBeds([]);
            }

            setLoading(false);
        };

        fetchTransferAndReceiving();
        return () => {
            isMounted = false;
        };
    }, [executionId]);

    const transferredFromDisplay =
        resolveWardNameById(wards, transferData?.fromWardId) ||
        (transferData?.fromWardId ? "Post-Operative Recovery" : "-");

    const fromBedDisplay =
        resolveBedNumberById(beds, transferData?.fromBedId) || "-";

    const destinationWardDisplay =
        resolveWardNameById(wards, transferData?.toWardId) ||
        selectedSurgery?.wardName ||
        "-";

    const destinationBedDisplay =
        resolveBedNumberById(beds, transferData?.toBedId) ||
        selectedSurgery?.bedNumber ||
        "-";

    return (
        <>
            <div className="subTitle">
                <h4>Patient Transfer & Receiving Details</h4>
            </div>

            {loading ? (
                <div className="text-center py-4 text-muted">
                    <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                    ></span>
                    Loading transfer & receiving details...
                </div>
            ) : !transferData && !recoveryData ? (
                <div className="text-center py-4 text-muted">
                    No patient transfer or receiving details recorded.
                </div>
            ) : (
                <>
                    <section className="patient-card ">
                        <div className="details-grid grid-col-4">
                            <div className="detail-item">
                                <span className="detail-label">Transferred From</span>
                                <span className="detail-value">{transferredFromDisplay}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Recovery Bed</span>
                                <span className="detail-value">{fromBedDisplay}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Destination</span>
                                <span className="detail-value">{destinationWardDisplay}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Destination Bed</span>
                                <span className="detail-value">{destinationBedDisplay}</span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Transfer Date & Time</span>
                                <span className="detail-value">
                                    {formatDateTimeForDisplay(
                                        transferData?.transferDatetime,
                                        "-"
                                    )}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Transferred By</span>
                                <span className="detail-value">
                                    {transferData?.transferredBy || "-"}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Accompanied By</span>
                                <span className="detail-value">
                                    {transferData?.accompaniedBy || "-"}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Transfer Mode</span>
                                <span className="detail-value">
                                    {transferData?.transferMode || "-"}
                                </span>
                            </div>

                            <div className="detail-item">
                                <span className="detail-label">Received By</span>
                                <span className="detail-value">
                                    {recoveryData?.receivedBy || "-"}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Received Date & Time</span>
                                <span className="detail-value">
                                    {formatDateTimeForDisplay(
                                        recoveryData?.receivedDatetime,
                                        "-"
                                    )}
                                </span>
                            </div>
                        </div>
                    </section>

                    <div className="row">
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Transfer Reason</label>
                            <textarea
                                className="form-control"
                                rows="2"
                                readOnly
                                value={transferData?.reasonForTransfer || ""}
                                placeholder="-"
                            ></textarea>
                        </div>
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Transfer Remarks</label>
                            <textarea
                                className="form-control"
                                rows="2"
                                readOnly
                                value={transferData?.transferRemarks || ""}
                                placeholder="-"
                            ></textarea>
                        </div>
                        <div className="col-md-4 mb-2">
                            <label className="form-label">Receiving Remarks</label>
                            <textarea
                                className="form-control"
                                rows="2"
                                readOnly
                                value={recoveryData?.receivingRemarks || ""}
                                placeholder="-"
                            ></textarea>
                        </div>
                    </div>
                </>
            )}
        </>
    );
};

export default TransferDetailsViewTab;