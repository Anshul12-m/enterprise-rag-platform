import { useEffect, useState } from "react";

import {
    Search as SearchIcon,
    FileText,
    LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";

import {
    getKnowledgeBases
} from "../services/knowledgeBaseService";

import {
    searchDocuments
} from "../services/searchService";

import SourceCard from "../components/chat/SourceCard";


const Search = () => {

    const [knowledgeBases, setKnowledgeBases] = useState([]);

    const [selectedIds, setSelectedIds] = useState([]);

    const [question, setQuestion] = useState("");

    const [searchType, setSearchType] = useState("hybrid");

    const [topK, setTopK] = useState(5);

    const [results, setResults] = useState([]);

    const [loading, setLoading] = useState(false);

    const [searched, setSearched] = useState(false);

    const [responseTime, setResponseTime] = useState(0);


    // Fetch Knowledge Bases

    useEffect(() => {

        const fetchKnowledgeBases = async () => {

            try {

                const data = await getKnowledgeBases();

                setKnowledgeBases(

                    Array.isArray(data)

                        ? data

                        : data.knowledgeBases || []

                );

            } catch (error) {

                toast.error("Failed to load knowledge bases");

            }

        };

        fetchKnowledgeBases();

    }, []);


    // Select Knowledge Bases

    const toggleKnowledgeBase = (id) => {

        if (
            !selectedIds.includes(id) &&
            selectedIds.length >= 10
        ) {

            toast.error("Maximum 10 knowledge bases");

            return;

        }

        setSelectedIds(previous =>

            previous.includes(id)

                ? previous.filter(item => item !== id)

                : [...previous, id]

        );

    };


    // Search Documents

    const handleSearch = async (event) => {

        event.preventDefault();


        if (!question.trim()) {

            toast.error("Enter a search question");

            return;

        }


        if (!selectedIds.length) {

            toast.error("Select a knowledge base");

            return;

        }


        setLoading(true);

        setSearched(false);

        setResults([]);


        try {

            const data = await searchDocuments({

                question: question.trim(),

                knowledgeBaseIds: selectedIds,

                searchType,

                topK: Number(topK)

            });


            setResults(data.results || []);

            setResponseTime(data.responseTime || 0);

            setSearched(true);

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                "Search failed"

            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div>

            <h1 className="text-2xl font-bold flex items-center gap-2">

                <SearchIcon size={28} />

                Advanced Document Search

            </h1>

            <p className="text-slate-500 mt-2 mb-6">

                Search organization documents using semantic,
                keyword or hybrid search.

            </p>


            <form
                onSubmit={handleSearch}
                className="bg-white rounded-xl shadow-sm p-6"
            >

                {/* Search Question */}

                <input
                    type="text"
                    value={question}
                    maxLength={2000}
                    disabled={loading}
                    onChange={event =>
                        setQuestion(event.target.value)
                    }
                    placeholder="Search your documents..."
                    className="w-full border border-slate-300 rounded-lg p-4"
                />


                {/* Search Options */}

                <div className="grid md:grid-cols-2 gap-4 mt-5">

                    <div>

                        <label className="block font-medium mb-2">

                            Search Type

                        </label>

                        <select
                            value={searchType}
                            disabled={loading}
                            onChange={event =>
                                setSearchType(event.target.value)
                            }
                            className="w-full border rounded-lg p-3"
                        >

                            <option value="hybrid">

                                Hybrid Search

                            </option>

                            <option value="semantic">

                                Semantic Search

                            </option>

                            <option value="keyword">

                                Keyword Search

                            </option>

                        </select>

                    </div>


                    <div>

                        <label className="block font-medium mb-2">

                            Maximum Results (Top K)

                        </label>

                        <select
                            value={topK}
                            disabled={loading}
                            onChange={event =>
                                setTopK(event.target.value)
                            }
                            className="w-full border rounded-lg p-3"
                        >

                            <option value={5}>5 Results</option>

                            <option value={10}>10 Results</option>

                            <option value={15}>15 Results</option>

                            <option value={20}>20 Results</option>

                        </select>

                    </div>

                </div>


                {/* Knowledge Bases */}

                <h2 className="font-semibold mt-6 mb-3">

                    Select Knowledge Bases

                </h2>

                <div className="grid md:grid-cols-2 gap-3">

                    {knowledgeBases.map(kb => (

                        <label
                            key={kb._id}
                            className="border rounded-lg p-3 flex items-center gap-3"
                        >

                            <input
                                type="checkbox"
                                checked={selectedIds.includes(kb._id)}
                                disabled={loading}
                                onChange={() =>
                                    toggleKnowledgeBase(kb._id)
                                }
                            />

                            {kb.name}

                        </label>

                    ))}

                </div>


                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white rounded-lg px-6 py-3 mt-6 flex items-center gap-2"
                >

                    {loading ? (

                        <LoaderCircle
                            size={20}
                            className="animate-spin"
                        />

                    ) : (

                        <SearchIcon size={20} />

                    )}

                    {loading ? "Searching..." : "Search Documents"}

                </button>

            </form>


            {/* Search Results */}

            {searched && (

                <div className="mt-6">

                    <div className="flex justify-between mb-4">

                        <h2 className="text-xl font-semibold">

                            Search Results ({results.length})

                        </h2>

                        <span className="text-sm text-slate-500">

                            {responseTime} ms

                        </span>

                    </div>


                    <div className="space-y-4">

                        {results.map((result, index) => (

                            <div
                                key={result._id}
                                className="bg-white p-5 rounded-xl shadow-sm"
                            >

                                <div className="flex items-center gap-2">

                                    <FileText
                                        size={22}
                                        className="text-blue-600"
                                    />

                                    <h3 className="font-semibold">

                                        {index + 1}.{" "}

                                        {result.metadata?.originalName}

                                    </h3>

                                </div>


                                <p className="text-slate-700 mt-4 whitespace-pre-wrap wrap-break-words">

                                    {result.content}

                                </p>


                                {/* Search Scores */}

                                <div className="flex flex-wrap gap-3 mt-4 text-xs">

                                    {result.semanticScore != null && (

                                        <span className="bg-blue-100 text-blue-700 p-2 rounded">

                                            Semantic:{" "}

                                            {result.semanticScore.toFixed(3)}

                                        </span>

                                    )}

                                    {result.keywordScore != null && (

                                        <span className="bg-purple-100 text-purple-700 p-2 rounded">

                                            Keyword:{" "}

                                            {result.keywordScore.toFixed(3)}

                                        </span>

                                    )}

                                    {result.rerankScore != null && (

                                        <span className="bg-green-100 text-green-700 p-2 rounded">

                                            Rerank:{" "}

                                            {result.rerankScore.toFixed(3)}

                                        </span>

                                    )}

                                    {result.rerankScore == null &&
                                        result.score != null && (

                                        <span className="bg-slate-100 p-2 rounded">

                                            Score:{" "}

                                            {result.score.toFixed(3)}

                                        </span>

                                    )}

                                </div>


                                <div className="mt-4">

                                    <SourceCard
                                        source={{
                                            sourceNumber: index + 1,
                                            documentId: result.documentId,
                                            knowledgeBaseId: result.knowledgeBaseId,
                                            documentName: result.metadata?.originalName,
                                            pageNumber: result.pageNumber
                                        }}
                                    />

                                </div>

                            </div>

                        ))}


                        {results.length === 0 && (

                            <div className="bg-white rounded-xl p-8 text-center text-slate-500">

                                No matching documents found.

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>

    );

};


export default Search;