import {
    ChevronLeft,
    ChevronRight
} from "lucide-react";


const Pagination = ({

    page,
    totalPages,
    onPageChange,
    disabled = false

}) => {

    const pages = Math.max(1, totalPages || 1);

    return (

        <div className="flex items-center
        justify-between bg-white p-4
        border border-slate-200 rounded-lg">

            <button

                disabled={disabled || page <= 1}

                onClick={() => onPageChange(page - 1)}

                className="flex items-center gap-2
                bg-slate-100 px-4 py-2 rounded-lg
                disabled:opacity-40"

            >

                <ChevronLeft size={18} />

                Previous

            </button>


            <span className="text-sm text-slate-600">

                Page {page} of {pages}

            </span>


            <button

                disabled={disabled || page >= pages}

                onClick={() => onPageChange(page + 1)}

                className="flex items-center gap-2
                bg-slate-100 px-4 py-2 rounded-lg
                disabled:opacity-40"

            >

                Next

                <ChevronRight size={18} />

            </button>

        </div>

    );

};

export default Pagination;