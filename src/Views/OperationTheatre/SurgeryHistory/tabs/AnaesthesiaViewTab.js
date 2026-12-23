
const AnaesthesiaViewTab = () => {
    return (
        <>
            <div className="subTitle">
                <h4>Anaesthesia Details</h4>
            </div>
            <section className="patient-card ">
                <div className="details-grid grid-col-4">
                    <div className="detail-item">
                        <span className="detail-label">Anaesthesia Type</span>
                        <span className="detail-value">General</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Anaesthetist</span>
                        <span className="detail-value">Assigned Anaesthetist</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">ASA Grade</span>
                        <span className="detail-value">II</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Start Time</span>
                        <span className="detail-value">03:50 PM</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">End Time</span>
                        <span className="detail-value">05:10 PM</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Complications</span>
                        <span className="detail-value">None Recorded</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Airway Management</span>
                        <span className="detail-value">Endotracheal Tube</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Pre-Induction BP</span>
                        <span className="detail-value">120/80</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Pre-Induction SpO2</span>
                        <span className="detail-value">98%</span>
                    </div>
                </div>
            </section>

            <div className="">
                <div className="subTitle">
                    <h4>Intraoperative Monitoring</h4>
                </div>
                <div className="table-responsive">
                        <table className="table table-bordered table-sm align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Time</th>
                                    <th>BP</th>
                                    <th>Pulse</th>
                                    <th>SpO2</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>04:00 PM</td>
                                    <td>120/80</td>
                                    <td>82</td>
                                    <td>99%</td>
                                </tr>                                
                                <tr>
                                    <td>04:30 PM</td>
                                    <td>118/78</td>
                                    <td>80</td>
                                    <td>99%</td>
                                </tr>                                
                                <tr>
                                    <td>05:00 PM</td>
                                    <td>122/80</td>
                                    <td>84</td>
                                    <td>98%</td>
                                </tr>                                
                            </tbody>
                        </table>
                    </div>
            </div>
        </>
    )
}

export default AnaesthesiaViewTab;