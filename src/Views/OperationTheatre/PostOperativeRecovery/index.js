import { useState } from "react";
import PostOperativeRecoveryTab from "./tabs/PostOperativeRecoveryTab";
import PatientTransferTab from "./tabs/PatientTransferTab";

const PostOperativeRecovery = () => {
    const [operativeRecovery, setOperativeRecovery] = useState(false);
    const [activeTab, setActiveTab] = useState("recovery");


    console.log("Aanand jiiiii", operativeRecovery)

    // ============================================================
    // RENDER: TAB CONTENT
    // ============================================================
    const renderTabContent = () => {
        switch (activeTab) {
            case "recovery":
                return <PostOperativeRecoveryTab setOperativeRecovery={setOperativeRecovery} />;
            case "transfer":
                return <PatientTransferTab setOperativeRecovery={setOperativeRecovery} />;
            default: return null;
        }
    };


    if (operativeRecovery) {
        return (
            <>
                <div className="content-wrapper">
                    <div className="card">
                        <div className="card-header">
                            <div class="d-flex align-items-center gap-2">
                                <button class="btn-back" title="Back" onClick={() => setOperativeRecovery(false)}><i class="icofont-arrow-left"></i></button>
                                <h4 class="card-title p-2 mb-0 ps-0">Post-Operative Recovery & Patient Transfer</h4>
                            </div>
                        </div>
                        <div className="card-body">

                            <section className="patient-card ">
                                <div className="patient-header">
                                    <h4>Patient A</h4>
                                    <p>IPD No. <strong>IP/26-27/30</strong></p>
                                </div>

                                <div className="details-grid grid-col-4">
                                    <div className="detail-item">
                                        <span className="detail-label">Age / Gender</span>
                                        <span className="detail-value">45 Years / Male</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Mobile No.</span>
                                        <span className="detail-value">9000000001</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Booking No.</span>
                                        <span className="detail-value">OT/26-27/11</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgery</span>
                                        <span className="detail-value">Tympanoplasty</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Surgeon</span>
                                        <span className="detail-value">Pratap Kumar Singh</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Anaesthesia</span>
                                        <span className="detail-value">General</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Operation Theatre</span>
                                        <span className="detail-value">OT-01</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Allocated Ward</span>
                                        <span className="detail-value">ENT Ward</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Allocated Bed</span>
                                        <span className="detail-value">ENT-05</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="detail-label">Surgery End Time</span>
                                        <span className="detail-value">12:00 PM</span>
                                    </div>

                                </div>
                            </section>


                            <div className="tabsContainer">
                                <div className="tabs-header">
                                    <button className={activeTab === "recovery" ? "tab active" : "tab"} onClick={() => setActiveTab("recovery")}>Post-Operative Recovery</button>
                                    <button className={activeTab === "transfer" ? "tab active" : "tab"} onClick={() => setActiveTab("transfer")}>Patient Transfer</button>
                                </div>

                                <div className="tabs-content">{renderTabContent()}</div>
                            </div>






                            {/* <div className="row align-items-end mb-2">
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Patient Name</label>
                                <input type="text" className="form-control" placeholder="Enter patient name" />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Mobile No.</label>
                                <input type="text" className="form-control" placeholder="Enter mobile number" minLength={10} maxLength={10} />
                            </div>
                            <div className="col-md-3 mb-3">
                                <button type="button" className="btn btn-secondary">Reset</button>
                            </div>
                        </div> */}



                        </div>
                    </div>
                </div>
            </>
        );
    }



    return (
        <>
            <div className="content-wrapper">
                <div className="card">
                    <div className="card-header">
                        <h4 class="card-title p-1 mb-0 ps-0">Post-Operative Recovery & Patient Transfer</h4>
                    </div>
                    <div className="card-body">

                        <div className="row align-items-end mb-2">
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Patient Name</label>
                                <input type="text" className="form-control" placeholder="Enter patient name" />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label className="form-label fw-bold">Mobile No.</label>
                                <input type="text" className="form-control" placeholder="Enter mobile number" minLength={10} maxLength={10} />
                            </div>
                            <div className="col-md-3 mb-3">
                                <button type="button" className="btn btn-primary me-2"><i className="fa fa-search me-1"></i> Search</button>
                                <button type="button" className="btn btn-secondary"><i className="fa fa-refresh me-1"></i> Reset</button>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-bordered table-hover table-sm align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Booking No.</th>
                                        <th>Patient Name</th>
                                        <th>Surgery</th>
                                        <th>Allocated Ward</th>
                                        <th>Ward Bed</th>
                                        <th>Recovery Bed</th>
                                        <th className="text-center">Status</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr onClick={() => setOperativeRecovery(true)} style={{ cursor: "pointer" }}>
                                        <td>OT/26-27/11</td>
                                        <td>Patient A</td>
                                        <td>Tympanoplasty</td>
                                        <td>ENT Ward</td>
                                        <td>ENT-05</td>
                                        <td>--</td>
                                        <td className="text-center"><span className="badge bg-warning text-dark">Pending for Recavery</span></td>
                                        <td className="text-center"><button className="btn btn-sm btn-outline-primary">View Details</button></td>
                                    </tr>
                                    <tr onClick={() => setOperativeRecovery(true)} style={{ cursor: "pointer" }}>
                                        <td>OT/26-27/12</td>
                                        <td>Patient B</td>
                                        <td>Appendectomy</td>
                                        <td>General Ward</td>
                                        <td>GW-08</td>
                                        <td>REC-02</td>
                                        <td className="text-center"><span className="badge bg-info text-dark">Under Recavery</span></td>
                                        <td className="text-center"><button className="btn btn-sm btn-outline-primary">View Details</button></td>
                                    </tr>
                                    <tr onClick={() => setOperativeRecovery(true)} style={{ cursor: "pointer" }}>
                                        <td>OT/26-27/13</td>
                                        <td>Patient C</td>
                                        <td>Hernia Repair</td>
                                        <td>Private Ward</td>
                                        <td>PW-03</td>
                                        <td>REC-03</td>
                                        <td className="text-center"><span className="badge bg-success">Ready for Transfer</span></td>
                                        <td className="text-center"><button className="btn btn-sm btn-outline-primary">View Details</button></td>
                                    </tr>

                                </tbody>
                            </table>
                        </div>


                    </div>
                </div>
            </div>
        </>
    )
}

export default PostOperativeRecovery;