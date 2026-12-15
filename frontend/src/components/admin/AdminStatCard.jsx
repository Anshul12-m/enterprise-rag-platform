const AdminStatCard = ({

    title,
    value,
    icon: Icon,
    color = "blue"

}) => {

    const colors = {

        blue: "bg-blue-100 text-blue-600",

        green: "bg-green-100 text-green-600",

        red: "bg-red-100 text-red-600",

        purple: "bg-purple-100 text-purple-600",

        orange: "bg-orange-100 text-orange-600",

        yellow: "bg-yellow-100 text-yellow-600"

    };


    return (

        <div className="bg-white rounded-xl border
        border-slate-200 p-5 shadow-sm">

            <div className="flex items-center
            justify-between">

                <div>

                    <p className="text-sm text-slate-500">
                        {title}
                    </p>

                    <h2 className="text-3xl font-bold
                    text-slate-800 mt-2">

                        {Number(value || 0).toLocaleString()}

                    </h2>

                </div>

                <div className={`p-3 rounded-xl
                    ${colors[color] || colors.blue}`}>

                    <Icon size={25} />

                </div>

            </div>

        </div>

    );

};

export default AdminStatCard;