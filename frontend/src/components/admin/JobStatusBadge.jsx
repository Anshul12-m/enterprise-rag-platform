const JobStatusBadge = ({ status }) => {

    const colors = {

        waiting: "bg-yellow-100 text-yellow-700",

        active: "bg-blue-100 text-blue-700",

        completed: "bg-green-100 text-green-700",

        failed: "bg-red-100 text-red-700",

        delayed: "bg-orange-100 text-orange-700",

        paused: "bg-purple-100 text-purple-700"

    };


    return (

        <span className={`px-3 py-1
        rounded-full text-xs font-semibold capitalize

        ${colors[status] ||
            "bg-slate-100 text-slate-700"
        }`}>

            {status || "Unknown"}

        </span>

    );

};

export default JobStatusBadge;