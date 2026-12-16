const RecoveryViewTab = () => {
    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Post-Operative Recovery</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Time</th>
                                <th>BP</th>
                                <th className="text-center">Pulse</th>
                                <th className="text-center">RR</th>
                                <th className="text-center">SpO2</th>
                                <th className="text-center">Pain Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>05:15 PM</td>
                                <td>120/80</td>
                                <td className="text-center">82</td>
                                <td className="text-center">18</td>
                                <td className="text-center">98%</td>
                                <td className="text-center">4</td>
                            </tr>
                            <tr>
                                <td>05:30 PM</td>
                                <td>118/78</td>
                                <td className="text-center">80</td>
                                <td className="text-center">18</td>
                                <td className="text-center">98%</td>
                                <td className="text-center">3</td>
                            </tr>
                            <tr>
                                <td>05:45 PM</td>
                                <td>120/80</td>
                                <td className="text-center">78</td>
                                <td className="text-center">16</td>
                                <td className="text-center">99%</td>
                                <td className="text-center">2</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <section className="patient-card ">
                    <div className="details-grid grid-col-3">
                        <div className="detail-item">
                            <span className="detail-label">Recovery Start</span>
                            <span className="detail-value">05:15 PM</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Recovery End</span>
                            <span className="detail-value">06:00 PM</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Recovery Score</span>
                            <span className="detail-value">10/10</span>
                        </div>

                        <div className="detail-item">
                            <span className="detail-label">Transfer Clearance</span>
                            <span className="detail-value">Cleared for ICU transfer</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Cleared By</span>
                            <span className="detail-value">Assigned Anaesthetist</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Clearance Time</span>
                            <span className="detail-value">06:00 PM</span>
                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}

export default RecoveryViewTab;