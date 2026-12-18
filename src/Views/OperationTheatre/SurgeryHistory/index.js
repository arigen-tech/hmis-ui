import { useState } from "react";
import SummaryViewTab from "./tabs/SummaryViewTab";
import AnaesthesiaViewTab from "./tabs/AnaesthesiaViewTab";
import DrugsViewTab from "./tabs/DrugsViewTab";
import ConsumablesViewTab from "./tabs/ConsumablesViewTab";
import ImplantsViewTab from "./tabs/ImplantsViewTab";
import OperativeDetailsViewTab from "./tabs/OperativeDetailsViewTab";
import SignOutViewTab from "./tabs/SignOutViewTab";
import RecoveryViewTab from "./tabs/RecoveryViewTab";
import TransferDetailsViewTab from "./tabs/TransferDetailsViewTab";
import { useLocation } from "react-router-dom";

const tabsHistory = [
    { key: "summary", label: "Summary" },
    { key: "anaesthesia", label: "Anaesthesia" },
    { key: "drugs", label: "Drugs" },
    { key: "consumables", label: "Consumables" },
    { key: "Implants", label: "Implants" },
    { key: "operativeDetails", label: "Operative Details" },
    { key: "signOut", label: "Sign Out" },
    { key: "recovery", label: "Recovery" },
    { key: "transferDetails", label: "Transfer Details" },
];


const SurgeryHistory = () => {
    const [isViewDetails, setIsViewDetails] = useState(false);
    const [activeTab, setActiveTab] = useState("summary");
    const location = useLocation();


    const renderTabOtSurgery = () => {
        switch (activeTab) {
            case "summary": return <SummaryViewTab />;
            case "anaesthesia": return <AnaesthesiaViewTab />;
            case "drugs": return <DrugsViewTab />;
            case "consumables": return <ConsumablesViewTab />;
            case "Implants": return <ImplantsViewTab />;
            case "operativeDetails": return <OperativeDetailsViewTab />;
            case "signOut": return <SignOutViewTab />;
            case "recovery": return <RecoveryViewTab />;
            case "transferDetails": return <TransferDetailsViewTab />;
            default: return null;
        }
    };

   
    if (isViewDetails) {
        return (
            <div className="content-wrapper">
                <div className={location.pathname === "/WardManagement" ? "" : "card"}>
                    <div className={location.pathname === "/WardManagement" ? "subTitle" : "card-header mb-0"}>
                        <div className="d-flex align-items-center gap-2">
                            <button className={location.pathname === "/WardManagement" ? "btn btn-sm btn-outline-primary btnBack" : "btn-back"} title="Back" onClick={() => setIsViewDetails(false)}><i className="icofont-arrow-left"></i></button>
                            <h4 className={location.pathname === "/WardManagement" ? "" : "p-1 mb-0 ps-0"}>Surgery History - View Details</h4>
                        </div>
                    </div>
                    <div className={location.pathname === "/WardManagement" ? "" : "card-body"}>
                        <section className="patient-card ">
                            <div className="details-grid grid-col-3">
                                <div className="detail-item">
                                    <span className="detail-label">Booking No.</span>
                                    <span className="detail-value">OT/26-27/08</span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Surgery</span>
                                    <span className="detail-value">Tympanoplasty</span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Surgery Date</span>
                                    <span className="detail-value">05/11/2026</span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Primary Surgeon</span>
                                    <span className="detail-value">Assigned Surgeon</span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Operation Theatre</span>
                                    <span className="detail-value">OT-01</span>
                                </div>

                                <div className="detail-item">
                                    <span className="detail-label">Surgery Status</span>
                                    <span className="detail-value">Completed</span>
                                </div>
                            </div>
                        </section>

                        <div className="tab-container mb-3">
                            {/* Tab Navigation */}
                            <ul className="nav nav-tabs">
                                {tabsHistory.map((tab) => {
                                    return (
                                        <li className="nav-item" key={tab.key}>
                                            <button type="button" className={`nav-link ${activeTab === tab.key ? "active" : ""}`} onClick={() => setActiveTab(tab.key)}>
                                                {tab.label}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            {/* Tab Content */}
                            <div className="tab-content-panel" >{renderTabOtSurgery()}</div>
                        </div>

                        <div className="d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-secondary" onClick={() => setIsViewDetails(false)}>Close</button>
                            <button type="button" className="btn btn-warning"><i className="fa fa-print"></i> Print Surgery Report</button>
                        </div>

                    </div>
                </div>
            </div>
        )
    }


    return (
        <div className="content-wrapper">
            <div className={location.pathname === "/WardManagement" ? "" : "card"} >
                <div className={location.pathname === "/WardManagement" ? "subTitle" : "card-header mb-0"}>
                    <h4 className={location.pathname === "/WardManagement" ? "" : "p-1 mb-0 ps-0"}>Surgery History</h4>
                </div>
                <div className={location.pathname === "/WardManagement" ? "" : "card-body"}>
                    <div className="row align-items-end mb-2">
                        <div className="col-md-3 mb-3">
                            <label className="form-label">From Date</label>
                            <input type="date" className="form-control" placeholder="Enter patient name" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">To Date</label>
                            <input type="date" className="form-control" placeholder="Enter patient name" />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label className="form-label">Admission</label>
                            <select className="form-select">
                                <option value="0">Current Admission</option>
                                <option value="1"></option>
                            </select>
                        </div>
                        <div className="col-md-3 mb-3">
                            <button type="button" className="btn btn-primary me-2"><i className="fa fa-search me-1"></i> Search</button>
                            <button type="button" className="btn btn-secondary"><i className="fa fa-refresh me-1"></i> Reset</button>
                        </div>
                    </div>
                    <div className="table-responsive">
                        <table className="table table-bordered table-hover table-sm align-middle mb-2">
                            <thead className="table-light">
                                <tr>
                                    <th>Booking No.</th>
                                    <th>Surgery Date</th>
                                    <th>Surgery</th>
                                    <th>Surgeon</th>
                                    <th>Major / Minor</th>
                                    <th>Anaesthesia</th>
                                    <th>Transferred To</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr onClick={() => setIsViewDetails(true)} style={{ cursor: "pointer" }}>
                                    <td>OT/26-27/11</td>
                                    <td>08/11/2026</td>
                                    <td>Ear Syringing</td>
                                    <td>Pratap Kumar Singh</td>
                                    <td>Minar</td>
                                    <td>None</td>
                                    <td>Same Ward</td>
                                    <td className="text-center">
                                        <span className="badge text-bg-success">Completed</span>
                                    </td>
                                    <td className="text-center">
                                        <button type="button" className="btn btn-outline-primary btn-sm">View Details</button>
                                    </td>
                                </tr>
                                <tr onClick={() => setIsViewDetails(true)} style={{ cursor: "pointer" }}>
                                    <td>OT/26-27/08</td>
                                    <td>05/11/2026</td>
                                    <td>Tympanoplasty</td>
                                    <td>Assigned Surgeon</td>
                                    <td>Major</td>
                                    <td>General</td>
                                    <td>ICU</td>
                                    <td className="text-center">
                                        <span className="badge text-bg-success">Completed</span>
                                    </td>
                                    <td className="text-center">
                                        <button type="button" className="btn btn-outline-primary btn-sm">View Details</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SurgeryHistory;
