import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import { OT_TEAM_MEMBER, SURGERY_DETAIL } from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const resolveTeamMemberNameById = (teamMembers = [], userId) => {
  if (!userId || !Array.isArray(teamMembers)) return "";
  const match = teamMembers.find(
    (m) => Number(m.userId || m.id) === Number(userId)
  );
  return match ? match.userFullName || match.userName || match.name || "" : "";
};

const formatYesNoDisplay = (flag) => {
  const code = String(flag || "").trim().toUpperCase();
  if (code === "Y" || code === "YES") return "Yes";
  if (code === "N" || code === "NO") return "No";
  return "-";
};

const OperativeDetailsViewTab = ({
  otBookingId,
  selectedSurgery,
  operativeData: prefetchedOperativeData,
  loadingOperative: prefetchedLoading,
  teamMembers: prefetchedTeamMembers,
}) => {
  const isControlledByParent = prefetchedOperativeData !== undefined;
  const bookingId = otBookingId ?? selectedSurgery?.otBookingId ?? selectedSurgery?.id;
  const [localLoading, setLocalLoading] = useState(false);
  const [localOperativeData, setLocalOperativeData] = useState(null);
  const [localTeamMembers, setLocalTeamMembers] = useState([]);

  useEffect(() => {
    if (isControlledByParent) return undefined;

    let isMounted = true;
    if (!bookingId) {
      setLocalOperativeData(null);
      setLocalTeamMembers([]);
      return () => {
        isMounted = false;
      };
    }

    const fetchOperativeDetails = async () => {
      setLocalLoading(true);
      const [detailResult, teamResult] = await Promise.allSettled([
        getRequest(`${SURGERY_DETAIL}/${bookingId}`),
        getRequest(`${OT_TEAM_MEMBER}?otBookingId=${bookingId}`),
      ]);

      if (!isMounted) return;

      if (detailResult.status === "fulfilled") {
        setLocalOperativeData(detailResult.value?.response || null);
      } else {
        if (detailResult.reason?.status !== 404) {
          console.error("Error fetching surgery operative details:", detailResult.reason);
        }
        setLocalOperativeData(null);
      }

      if (teamResult.status === "fulfilled") {
        const resp = teamResult.value?.response;
        const list = Array.isArray(resp?.teamMembers)
          ? resp.teamMembers
          : Array.isArray(resp)
            ? resp
            : [];
        setLocalTeamMembers(list);
      } else {
        setLocalTeamMembers([]);
      }

      setLocalLoading(false);
    };

    fetchOperativeDetails();
    return () => {
      isMounted = false;
    };
  }, [bookingId, isControlledByParent]);

  const loading = isControlledByParent ? Boolean(prefetchedLoading) : localLoading;
  const operativeData = isControlledByParent ? prefetchedOperativeData : localOperativeData;
  const teamMembers = isControlledByParent ? prefetchedTeamMembers || [] : localTeamMembers;

  const primarySurgeonDisplay =
    resolveTeamMemberNameById(teamMembers, operativeData?.primarySurgeonId) ||
    operativeData?.primarySurgeonName ||
    selectedSurgery?.surgeonName ||
    "-";

  const assistantSurgeonDisplay =
    resolveTeamMemberNameById(teamMembers, operativeData?.assistantSurgeonId) ||
    operativeData?.assistantSurgeonName ||
    "-";

  const complicationDisplay = formatYesNoDisplay(operativeData?.complication);

  return (
    <>
      <div className="subTitle">
        <h4>Operative Details</h4>
      </div>
      {loading ? (
        <div className="text-center py-4 text-muted">
          <span
            className="spinner-border spinner-border-sm me-2"
            role="status"
            aria-hidden="true"
          ></span>
          Loading operative details...
        </div>
      ) : !operativeData ? (
        <div className="text-center py-4 text-muted">
          No operative details recorded for this surgery.
        </div>
      ) : (
        <>
          <section className="patient-card ">
            <div className="details-grid grid-col-4">
              <div className="detail-item">
                <span className="detail-label">Surgery Start Time</span>
                <span className="detail-value">
                  {formatDateTimeForDisplay(operativeData.surgeryStartDatetime, "-")}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Surgery End Time</span>
                <span className="detail-value">
                  {formatDateTimeForDisplay(operativeData.surgeryEndDatetime, "-")}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Primary Surgeon</span>
                <span className="detail-value">{primarySurgeonDisplay}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Assistant Surgeon</span>
                <span className="detail-value">{assistantSurgeonDisplay}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Estimated Blood Loss</span>
                <span className="detail-value">
                  {operativeData.estimatedBloodLossMl !== null &&
                  operativeData.estimatedBloodLossMl !== undefined
                    ? `${operativeData.estimatedBloodLossMl} ml`
                    : "-"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Drain Placed</span>
                <span className="detail-value">
                  {formatYesNoDisplay(operativeData.drainPlaced)}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Complication</span>
                <span className="detail-value">{complicationDisplay}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Specimen Collected</span>
                <span className="detail-value">
                  {formatYesNoDisplay(operativeData.specimenCollected)}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Surgery Outcome</span>
                <span className="detail-value">
                  {operativeData.executionStatus || "-"}
                </span>
              </div>
            </div>
          </section>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Pre Op Diagnosis</label>
              <textarea
                className="form-control"
                rows="2"
                value={operativeData.preOpDiagnosis || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Post Op Diagnosis</label>
              <textarea
                className="form-control"
                rows="2"
                value={operativeData.postOpDiagnosis || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Procedure Performed</label>
              <textarea
                className="form-control"
                rows="3"
                value={operativeData.procedurePerformed || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Operative Notes</label>
              <textarea
                className="form-control"
                rows="3"
                value={operativeData.operativeNotes || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Surgical Findings</label>
              <textarea
                className="form-control"
                rows="3"
                value={operativeData.operativeFindings || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            {(complicationDisplay === "Yes" || operativeData.complicationRemarks) && (
              <div className="col-md-6 mb-3">
                <label className="form-label">Complication Remarks</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={operativeData.complicationRemarks || ""}
                  placeholder="-"
                  readOnly
                ></textarea>
              </div>
            )}
            <div className="col-md-6 mb-3">
              <label className="form-label">Post-Operative Notes</label>
              <textarea
                className="form-control"
                rows="2"
                value={operativeData.postOperativeNotes || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Post-Operative Instructions</label>
              <textarea
                className="form-control"
                rows="2"
                value={operativeData.postOperativeInstructions || ""}
                placeholder="-"
                readOnly
              ></textarea>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default OperativeDetailsViewTab;