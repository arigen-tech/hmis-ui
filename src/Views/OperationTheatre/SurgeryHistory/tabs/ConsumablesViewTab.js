
const ConsumablesViewTab = () => {
    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Consumables Used During Surgery</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Consumable</th>
                                <th className="text-center">Used Qty</th>
                                <th>Unit</th>
                                <th>Batch No.</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Surgical Gloves</td>
                                <td className="text-center">4</td>
                                <td>Pair</td>
                                <td>B001</td>
                            </tr>
                            <tr>
                                <td>Sterile Gauze</td>
                                <td className="text-center">5</td>
                                <td>Piece</td>
                                <td>B002</td>
                            </tr>
                            <tr>
                                <td>Surgical Suture</td>
                                <td className="text-center">2</td>
                                <td>Piece</td>
                                <td>B003</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}

export default ConsumablesViewTab;