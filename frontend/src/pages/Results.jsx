import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Download, Search, Filter, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

export function Results() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('ALL'); // ALL, PASSED, FAILED

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await axios.get(`${API_BASE}/students`);
                setStudents(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    const handleDownload = (format) => {
        window.open(`${API_BASE}/export/${format}`, '_blank');
    };

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.roll_number.includes(searchTerm) || (student.name && student.name.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesFilter = filter === 'ALL' || student.result_status === filter;
        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Extracted Results</h1>
                    <p className="text-muted-foreground mt-1">View, search, filter and download student results.</p>
                </div>

                <div className="flex bg-muted/50 p-1 rounded-lg border border-border">
                    <button onClick={() => handleDownload('csv')} className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-colors flex items-center gap-2">
                        <Download size={14} /> CSV
                    </button>
                    <button onClick={() => handleDownload('excel')} className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-colors flex items-center gap-2">
                        <Download size={14} /> Excel
                    </button>
                    <button onClick={() => handleDownload('pdf')} className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-colors flex items-center gap-2 text-primary">
                        <Download size={14} /> PDF
                    </button>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-col md:flex-row justify-between gap-4 bg-muted/20 border-b border-border py-4">
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search by Roll No or Name..."
                            className="w-full flex h-9 rounded-md border border-input bg-background pl-9 pr-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <select
                            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="ALL">All Results</option>
                            <option value="PASSED">Passed Only</option>
                            <option value="FAILED">Failed Only</option>
                        </select>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                                <tr>
                                    <th className="px-6 py-4">Roll Number</th>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4 text-center">Total Marks</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-muted-foreground">
                                            No results found matching your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredStudents.map((student) => (
                                        <tr key={student.id} className="bg-background border-b border-border hover:bg-muted/30 transition-colors">
                                            <td className="px-6 py-4 font-mono font-medium">{student.roll_number}</td>
                                            <td className="px-6 py-4">{student.name || 'N/A'}</td>
                                            <td className="px-6 py-4 text-center font-semibold">{student.total_marks || '-'}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${student.result_status === 'PASSED'
                                                        ? 'bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400'
                                                        : 'bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400'
                                                    }`}>
                                                    {student.result_status || 'UNKNOWN'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-primary hover:underline text-sm font-medium">View</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t border-border flex justify-between items-center text-sm text-muted-foreground bg-muted/10">
                        <span>Showing {filteredStudents.length} results</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
