
import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import {
    MAS_ASA_GRADE,
    OT_TEAM_MEMBER,
    SURGERY_ANAESTHESIA,
} from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const resolveTeamMemberNameById = (teamMembers = [], userId) => {
    if (!userId || !Array.isArray(teamMembers)) return "";
    const match = teamMembers.find(
        (m) => Number(m.userId || m.id) === Number(userId)
    );
    return match ? match.userFullName || match.userName || match.name || "" : "";
};

const AnaesthesiaViewTab = ({ otBookingId, selectedSurgery }) => {
    const bookingId = otBookingId ?? selectedSurgery?.otBookingId ?? selectedSurgery?.id;
    const isAnesthesiaNotRequired =
        String(selectedSurgery?.isAnesthesiaRequired || "").trim().toUpperCase() === "N";
    const [loading, setLoading] = useState(false);
    const [anaesthesiaData, setAnaesthesiaData] = useState(null);
    const [teamMembers, setTeamMembers] = useState([]);
    const [asaGrades, setAsaGrades] = useState([]);

    useEffect(() => {
        let isMounted = true;
        if (!bookingId || isAnesthesiaNotRequired) {
            setAnaesthesiaData(null);
            setTeamMembers([]);
            setLoading(false);
            return () => {
                isMounted = false;
            };
        }

        const fetchAnaesthesiaDetails = async () => {
            setLoading(true);
            const [anaesthesiaResult, teamResult, gradeResult] = await Promise.allSettled([
                getRequest(`${SURGERY_ANAESTHESIA}/${bookingId}`),
                getRequest(`${OT_TEAM_MEMBER}?otBookingId=${bookingId}`),
                getRequest(`${MAS_ASA_GRADE}/getAll/1?page=0&size=50`),
            ]);

            if (!isMounted) return;

            if (anaesthesiaResult.status === "fulfilled") {
                setAnaesthesiaData(anaesthesiaResult.value?.response?.anaesthesia || null);
            } else {
                if (anaesthesiaResult.reason?.status !== 404) {
                    console.error("Error fetching surgery anaesthesia:", anaesthesiaResult.reason);
                }
                setAnaesthesiaData(null);
            }

            if (teamResult.status === "fulfilled") {
                const resp = teamResult.value?.response;
                const list = Array.isArray(resp?.teamMembers)
                    ? resp.teamMembers
                    : Array.isArray(resp)
                      ? resp
                      : [];
                setTeamMembers(list);
            } else {
                setTeamMembers([]);
            }

            if (gradeResult.status === "fulfilled") {
                const resp = gradeResult.value?.response;
                const list = Array.isArray(resp?.content)
                    ? resp.content
                    : Array.isArray(resp)
                      ? resp
                      : [];
                setAsaGrades(list);
            }

            setLoading(false);
        };

        fetchAnaesthesiaDetails();
        return () => {
            isMounted = false;
        };
    }, [bookingId, isAnesthesiaNotRequired]);

    const matchedGrade = anaesthesiaData?.asaGradeId
        ? asaGrades.find(
              (g) => String(g.gradeId) === String(anaesthesiaData.asaGradeId)
          )
        : null;

    const asaGradeDisplay = matchedGrade
        ? matchedGrade.gradeName || matchedGrade.gradeCode || "-"
        : anaesthesiaData?.asaGradeId
          ? `Grade ${anaesthesiaData.asaGradeId}`
          : "-";

    const anaesthetistDisplay =
        resolveTeamMemberNameById(teamMembers, anaesthesiaData?.anaesthetistId) ||
        anaesthesiaData?.anaesthetistName ||
        "-";

    const assistantAnaesthetistDisplay =
        resolveTeamMemberNameById(
            teamMembers,
            anaesthesiaData?.assistantAnaesthetistId
        ) ||
        anaesthesiaData?.assistantAnaesthetistName ||
        "-";

    const complicationsDisplay =
        String(anaesthesiaData?.complication || "").trim().toUpperCase() === "Y"
            ? anaesthesiaData?.complicationRemarks || "Yes"
            : "None Recorded";

    return (
        <>
            <div className="subTitle">
                <h4>Anaesthesia Details</h4>
            </div>
            {isAnesthesiaNotRequired ? (
                <div className="alert alert-info mb-0">
                    Not Required
                </div>
            ) : loading ? (
                <div className="text-center py-4 text-muted">
                    <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                    ></span>
                    Loading anaesthesia details...
                </div>
            ) : !anaesthesiaData ? (
                <div className="text-center py-4 text-muted">
                    No anaesthesia details recorded for this surgery.
                </div>
            ) : (
                <section className="patient-card ">
                    <div className="details-grid grid-col-4">
                        <div className="detail-item">
                            <span className="detail-label">Anaesthesia Type</span>
                            <span className="detail-value">
                                {anaesthesiaData.anaesthesiaTypeName || "-"}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Anaesthetist</span>
                            <span className="detail-value">{anaesthetistDisplay}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Assistant Anaesthetist</span>
                            <span className="detail-value">{assistantAnaesthetistDisplay}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">ASA Grade</span>
                            <span className="detail-value">{asaGradeDisplay}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Start Time</span>
                            <span className="detail-value">
                                {formatDateTimeForDisplay(
                                    anaesthesiaData.anaesthesiaStartDatetime,
                                    "-"
                                )}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">End Time</span>
                            <span className="detail-value">
                                {formatDateTimeForDisplay(
                                    anaesthesiaData.anaesthesiaEndDatetime,
                                    "-"
                                )}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Complications</span>
                            <span className="detail-value">{complicationsDisplay}</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Airway Management</span>
                            <span className="detail-value">
                                {anaesthesiaData.airwayManagement || "-"}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Pre-Induction BP</span>
                            <span className="detail-value">
                                {anaesthesiaData.preInductionBp || "-"}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Pre-Induction Pulse</span>
                            <span className="detail-value">
                                {anaesthesiaData.preInductionPulse ?? "-"}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Pre-Induction SpO2</span>
                            <span className="detail-value">
                                {anaesthesiaData.preInductionSpo2 !== null &&
                                anaesthesiaData.preInductionSpo2 !== undefined
                                    ? `${anaesthesiaData.preInductionSpo2}%`
                                    : "-"}
                            </span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Anaesthesia Notes</span>
                            <span className="detail-value">
                                {anaesthesiaData.anaesthesiaNotes || "-"}
                            </span>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};

export default AnaesthesiaViewTab;