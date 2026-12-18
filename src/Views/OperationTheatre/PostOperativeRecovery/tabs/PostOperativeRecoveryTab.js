import { useEffect, useRef, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import {
  GET_USERS_BY_USER_TYPE,
  MAS_OT_TEAM_ROLE_GET_ALL,
} from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const AIRWAY_STATUS_OPTIONS = [
  "Patent",
  "Partially Obstructed",
  "Obstructed",
  "Requires Airway Support",
];

const OXYGEN_SUPPORT_OPTIONS = [
  "Room Air",
  "Nasal Cannula",
  "Oxygen Mask",
  "Non-Rebreather Mask",
  "CPAP/BiPAP",
  "Ventilator",
];

const NAUSEA_VOMITING_OPTIONS = [
  "None",
  "Nausea Only",
  "Vomiting",
  "Both",
];

const ACTIVE_BLEEDING_OPTIONS = ["Yes", "No"];

const CONSCIOUSNESS_OPTIONS = [
  "Alert",
  "Drowsy",
  "Responds to Voice",
  "Responds to Pain",
  "Unresponsive",
];

const CLEARANCE_STATUS_OPTIONS = [
  "Under Observation",
  "Cleared for Ward",
  "Cleared for ICU Transfer",
];

const PostOperativeRecoveryTab = ({setOperativeRecovery}) => {
    const [addObservation, setAddObservation] = useState(false);
    const [observationForm, setObservationForm] = useState({
        consciousness: "",
        oxygenSupport: "",
    });
    const [assessment, setAssessment] = useState({
        airwayStatus: "",
        oxygenSupport: "",
        nauseaVomiting: "",
        activeBleeding: "",
        consciousness: "",
        aldreteScore: "",
        clearanceStatus: "",
        clearedById: null,
        clearedByName: "",
        clearanceDateTime: formatDateTimeForDisplay(new Date(), "-"),
        assessmentRemarks: "",
    });

    const [clearedByOptions, setClearedByOptions] = useState([]);
    const [loadingClearedBy, setLoadingClearedBy] = useState(false);
    const [clearedBySearch, setClearedBySearch] = useState("");
    const [showClearedByDropdown, setShowClearedByDropdown] = useState(false);
    const clearedByWrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (clearedByWrapperRef.current && !clearedByWrapperRef.current.contains(e.target)) {
                setShowClearedByDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        let isMounted = true;
        const fetchAuthorizedDoctors = async () => {
            setLoadingClearedBy(true);
            try {
                const rolesRes = await getRequest(MAS_OT_TEAM_ROLE_GET_ALL);
                const rawRoles = Array.isArray(rolesRes?.response) ? rolesRes.response : [];
                const activeRoles = rawRoles.filter((r) => !r.status || String(r.status).toUpperCase() === "Y");
                const doctorRoles = activeRoles.filter((r) => {
                    const text = `${r.roleCode || ""} ${r.roleName || ""}`.toLowerCase();
                    return (
                        text.includes("surgeon") ||
                        text.includes("anaesthet") ||
                        text.includes("anesthet") ||
                        text.includes("doctor")
                    );
                });
                const targetRoles = doctorRoles.length > 0 ? doctorRoles : activeRoles;
                const uniqueUserTypeIds = Array.from(
                    new Set(
                        targetRoles
                            .map((r) => r.userTypeId)
                            .filter((id) => id !== null && id !== undefined && id !== "")
                    )
                );

                const usersMap = new Map();
                await Promise.all(
                    uniqueUserTypeIds.map(async (uId) => {
                        try {
                            const userRes = await getRequest(`${GET_USERS_BY_USER_TYPE}?userTypeId=${uId}`);
                            const list = Array.isArray(userRes?.response) ? userRes.response : [];
                            list.forEach((u) => {
                                if (u?.userId && !usersMap.has(u.userId)) {
                                    const fullName = (u.fullName || u.userName || u.name || "")
                                        .replace(/\s+/g, " ")
                                        .trim();
                                    if (fullName) {
                                        usersMap.set(u.userId, {
                                            userId: u.userId,
                                            fullName,
                                            designation: u.designationName || u.userTypeName || "",
                                        });
                                    }
                                }
                            });
                        } catch (err) {
                            console.error(`Error fetching users for userTypeId ${uId}:`, err);
                        }
                    })
                );

                if (isMounted) {
                    setClearedByOptions(
                        Array.from(usersMap.values()).sort((a, b) =>
                            a.fullName.localeCompare(b.fullName)
                        )
                    );
                }
            } catch (error) {
                console.error("Error loading authorized doctors / anaesthetists:", error);
                if (isMounted) setClearedByOptions([]);
            } finally {
                if (isMounted) setLoadingClearedBy(false);
            }
        };

        fetchAuthorizedDoctors();
        return () => {
            isMounted = false;
        };
    }, []);

    const handleAssessmentChange = (field, value) => {
        setAssessment((prev) => ({ ...prev, [field]: value }));
    };

    const handleAldreteScoreChange = (raw) => {
        if (raw === "") {
            handleAssessmentChange("aldreteScore", "");
            return;
        }
        if (!/^\d{1,2}$/.test(raw)) return;
        const num = Number(raw);
        if (num >= 0 && num <= 10) {
            handleAssessmentChange("aldreteScore", raw);
        }
    };

    const filteredClearedByOptions = clearedByOptions.filter((doc) => {
        const query = clearedBySearch.trim().toLowerCase();
        if (!query) return true;
        return (
            doc.fullName.toLowerCase().includes(query) ||
            (doc.designation && doc.designation.toLowerCase().includes(query))
        );
    });

    const handleSelectClearedBy = (doc) => {
        setAssessment((prev) => ({
            ...prev,
            clearedById: doc.userId,
            clearedByName: doc.fullName,
        }));
        setClearedBySearch(doc.fullName);
        setShowClearedByDropdown(false);
    };

    const handleSaveAssessment = () => {
        setAssessment((prev) => ({
            ...prev,
            clearanceDateTime: formatDateTimeForDisplay(new Date(), "-"),
        }));
    };
  return (
    <>
            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Room Admission</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Room <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="Recovery Room 1" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Recovery Bed <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="REC-01" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Date <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="13/12/26" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received Time <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="12:15 PM" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Received By</label>
                            <input type="text" className="form-control" placeholder="Logged-in Nurse" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Handover Given By <span className="text-danger">*</span></label>
                            <input type="text" className="form-control" placeholder="OT Nurse" />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Receiving Remarks</label>
                            <textarea className="form-control" placeholder="Enter patient condition at the time of receiving"></textarea>
                        </div>

                    </div>
                </div>

            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Post-Operative Instructions</h4>
                </div>
                <div className="card-body">
                    <div className="row mb-2">
                        <div className="col-md-6">
                            <label className="form-label">Surgeon Instructions</label>
                            <textarea className="form-control" placeholder="Monitor vitals, surgical site and dressing. Follow prescribed medication orders." readOnly ></textarea>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label">Anaesthetist Instructions</label>
                            <textarea className="form-control" placeholder="Monitor oxygen saturation, respiratory status and level of consciousness." readOnly></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card mb-4">
                <div className="subTitle mb-0">
                    <h4>Recovery Observations</h4>
                    <button className="btn btn-primary btn-sm" onClick={() => setAddObservation(true)}>+ Add Observation</button>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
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
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style={{ cursor: "pointer" }}>
                                    <td>12:15 PM</td>
                                    <td>120/80</td>
                                    <td className="text-center">82</td>
                                    <td className="text-center">18</td>
                                    <td className="text-center">98%</td>
                                    <td className="text-center">98.6</td>
                                    <td>4</td>
                                    <td>Drowsy</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                                <tr style={{ cursor: "pointer" }}>
                                    <td>12:30 PM</td>
                                    <td>118/78</td>
                                    <td className="text-center">80</td>
                                    <td className="text-center">18</td>
                                    <td className="text-center">98%</td>
                                    <td className="text-center">98.6</td>
                                    <td>3</td>
                                    <td>Responding</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                                <tr style={{ cursor: "pointer" }}>
                                    <td>01:00 PM</td>
                                    <td>120/80</td>
                                    <td className="text-center">78</td>
                                    <td className="text-center">16</td>
                                    <td className="text-center">99%</td>
                                    <td className="text-center">98.4</td>
                                    <td>2</td>
                                    <td>Alert</td>
                                    <td className="text-center"><div className="btnCenter"><button className="btn-view" title="View"><i className="fa fa-eye"></i></button></div></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>


            <div className="card mb-3">
                <div className="subTitle mb-0">
                    <h4>Recovery Assessment & Clearance</h4>
                </div>
                <div className="card-body">

                    <div className="row mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Airway Status</label>
                            <select
                                className="form-select"
                                value={assessment.airwayStatus}
                                onChange={(e) => handleAssessmentChange("airwayStatus", e.target.value)}
                            >
                                <option value="">Select</option>
                                {AIRWAY_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Oxygen Support</label>
                            <select
                                className="form-select"
                                value={assessment.oxygenSupport}
                                onChange={(e) => handleAssessmentChange("oxygenSupport", e.target.value)}
                            >
                                <option value="">Select</option>
                                {OXYGEN_SUPPORT_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Nausea / Vomiting</label>
                            <select
                                className="form-select"
                                value={assessment.nauseaVomiting}
                                onChange={(e) => handleAssessmentChange("nauseaVomiting", e.target.value)}
                            >
                                <option value="">Select</option>
                                {NAUSEA_VOMITING_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Active Bleeding</label>
                            <select
                                className="form-select"
                                value={assessment.activeBleeding}
                                onChange={(e) => handleAssessmentChange("activeBleeding", e.target.value)}
                            >
                                <option value="">Select</option>
                                {ACTIVE_BLEEDING_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Consciousness</label>
                            <select
                                className="form-select"
                                value={assessment.consciousness}
                                onChange={(e) => handleAssessmentChange("consciousness", e.target.value)}
                            >
                                <option value="">Select</option>
                                {CONSCIOUSNESS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Aldrete Score (0-10)</label>
                            <input
                                type="number"
                                className="form-control"
                                min={0}
                                max={10}
                                step={1}
                                placeholder="0 - 10"
                                value={assessment.aldreteScore}
                                onChange={(e) => handleAldreteScoreChange(e.target.value)}
                            />
                        </div>

                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Status <span className="text-danger">*</span></label>
                            <select
                                className="form-select"
                                value={assessment.clearanceStatus}
                                onChange={(e) => handleAssessmentChange("clearanceStatus", e.target.value)}
                            >
                                <option value="">Select</option>
                                {CLEARANCE_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 mb-3" ref={clearedByWrapperRef}>
                            <label className="form-label">Cleared By <span className="text-danger">*</span></label>
                            <div className="position-relative">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder={loadingClearedBy ? "Loading doctors..." : "Search Authorized Doctor / Anaesthetist"}
                                    value={clearedBySearch}
                                    onFocus={() => setShowClearedByDropdown(true)}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setClearedBySearch(val);
                                        setShowClearedByDropdown(true);
                                        if (assessment.clearedById) {
                                            setAssessment((prev) => ({
                                                ...prev,
                                                clearedById: null,
                                                clearedByName: "",
                                            }));
                                        }
                                    }}
                                    autoComplete="off"
                                />
                                {clearedBySearch && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-link position-absolute top-50 end-0 translate-middle-y text-muted text-decoration-none px-2"
                                        title="Clear"
                                        onClick={() => {
                                            setClearedBySearch("");
                                            setAssessment((prev) => ({
                                                ...prev,
                                                clearedById: null,
                                                clearedByName: "",
                                            }));
                                            setShowClearedByDropdown(false);
                                        }}
                                    >
                                        <i className="fa fa-times"></i>
                                    </button>
                                )}
                                {showClearedByDropdown && (
                                    <ul
                                        className="dropdown-menu show w-100 shadow-sm"
                                        style={{ maxHeight: "220px", overflowY: "auto", zIndex: 1055 }}
                                    >
                                        {loadingClearedBy ? (
                                            <li className="dropdown-item text-muted small">Loading...</li>
                                        ) : filteredClearedByOptions.length > 0 ? (
                                            filteredClearedByOptions.map((doc) => (
                                                <li key={doc.userId}>
                                                    <button
                                                        type="button"
                                                        className={`dropdown-item ${String(assessment.clearedById) === String(doc.userId) ? "active" : ""}`}
                                                        onClick={() => handleSelectClearedBy(doc)}
                                                    >
                                                        <div>{doc.fullName}</div>
                                                        {doc.designation && (
                                                            <small className={String(assessment.clearedById) === String(doc.userId) ? "text-white-50" : "text-muted"}>
                                                                {doc.designation}
                                                            </small>
                                                        )}
                                                    </button>
                                                </li>
                                            ))
                                        ) : (
                                            <li className="dropdown-item text-muted small">
                                                No Authorized Doctor / Anaesthetist found
                                            </li>
                                        )}
                                    </ul>
                                )}
                            </div>
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Clearance Date & Time</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="System Generated"
                                value={assessment.clearanceDateTime}
                                readOnly
                            />
                        </div>

                        <div className="col-md-9">
                            <label className="form-label">Assessment Remarks</label>
                            <textarea
                                className="form-control"
                                placeholder="Enter recovery assessment remarks"
                                value={assessment.assessmentRemarks}
                                onChange={(e) => handleAssessmentChange("assessmentRemarks", e.target.value)}
                            ></textarea>
                        </div>
                    </div>

                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center">
                <button className="btn btnOutline" onClick={() => setOperativeRecovery(false)}><i className="icofont-arrow-left"></i> <span>Back to List</span></button>
                <button type="button" className="btn btn-primary" onClick={handleSaveAssessment}>Save Observation</button>
            </div>

    
            {/* ============================= */}
            {/* Add Observation Modal */}
            {addObservation && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h4 className="modal-title">Add Recovery Observation</h4>
                                <button type="button" className="btn-close" onClick={() => setAddObservation(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row mb-2">
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Observation Date <span className="text-danger">*</span></label>
                                        <input type="date" className="form-control" placeholder="" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Observation Time <span className="text-danger">*</span></label>
                                        <input type="time" className="form-control" placeholder="" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Recorded By</label>
                                        <input type="text" className="form-control" placeholder="Logged-in Nurse" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Systolic BP (mmHg)</label>
                                        <input type="text" className="form-control" placeholder="120" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Diastolic BP (mmHg)</label>
                                        <input type="text" className="form-control" placeholder="80" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pulse (bpm)</label>
                                        <input type="text" className="form-control" placeholder="82" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Respiratory Rate (/min)</label>
                                        <input type="text" className="form-control" placeholder="18" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">SpO2 (%)</label>
                                        <input type="text" className="form-control" placeholder="98" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Temperature ("F)</label>
                                        <input type="text" className="form-control" placeholder="98.6" />
                                    </div>

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Pain Score (0-10)</label>
                                        <input type="text" className="form-control" placeholder="2" />
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Consciousness</label>
                                        <select
                                            className="form-select"
                                            value={observationForm.consciousness}
                                            onChange={(e) =>
                                                setObservationForm((prev) => ({
                                                    ...prev,
                                                    consciousness: e.target.value,
                                                }))
                                            }
                                        >
                                            <option value="">Select</option>
                                            {CONSCIOUSNESS_OPTIONS.map((opt) => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">Oxygen Support</label>
                                        <select
                                            className="form-select"
                                            value={observationForm.oxygenSupport}
                                            onChange={(e) =>
                                                setObservationForm((prev) => ({
                                                    ...prev,
                                                    oxygenSupport: e.target.value,
                                                }))
                                            }
                                        >
                                            <option value="">Select</option>
                                            {OXYGEN_SUPPORT_OPTIONS.map((opt) => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label">Observation Remarks / Interventions</label>
                                        <textarea className="form-control" placeholder="Enter observation remarks and clinical interventions"></textarea>
                                    </div>

                                </div>
                            </div>
                            <div className="modal-footer justify-content-end gap-2">
                                <button type="button" className="btn btn-secondary" onClick={() => setAddObservation(false)}>Cancel</button>
                                <button type="button" className="btn btn-primary">Save Observation</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </>
  )
}

export default PostOperativeRecoveryTab;