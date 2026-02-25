import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import axios from 'axios';
import { Play, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

export function Scraper() {
    const [targetUrl, setTargetUrl] = useState('https://www.osmania.ac.in/res07/20251290.jsp');
    const [startRoll, setStartRoll] = useState('');
    const [endRoll, setEndRoll] = useState('');
    const [jobId, setJobId] = useState(null);
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const startScrape = async (e) => {
        e.preventDefault();
        if (!startRoll || !endRoll) return;

        setLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${API_BASE}/scrape`, {
                url: targetUrl,
                start_roll: startRoll,
                end_roll: endRoll
            });
            setJobId(res.data.job_id);
        } catch (err) {
            setError("Failed to start extraction. Ensure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let interval;
        if (jobId && (!status || status.status === 'running')) {
            interval = setInterval(async () => {
                try {
                    const res = await axios.get(`${API_BASE}/scrape/${jobId}`);
                    setStatus(res.data);
                    if (res.data.status !== 'running') {
                        clearInterval(interval);
                    }
                } catch (err) {
                    console.error(err);
                }
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [jobId, status]);

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Data Extraction Pipeline</h1>
                <p className="text-muted-foreground mt-2">
                    Enter a range of roll numbers to automatically fetch and store student results from the university database.
                </p>
            </div>

            <Card className="border-primary/20 shadow-lg shadow-primary/5">
                <CardHeader>
                    <CardTitle>Configure Extraction</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={startScrape} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none">Target Website URL</label>
                            <input
                                type="url"
                                value={targetUrl}
                                onChange={(e) => setTargetUrl(e.target.value)}
                                className="w-full flex h-10 border border-input px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 rounded-md bg-background"
                                placeholder="https://www.osmania.ac.in/res07/20251290.jsp"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">From Roll Number</label>
                                <input
                                    type="text"
                                    pattern="[0-9]*"
                                    value={startRoll}
                                    onChange={(e) => setStartRoll(e.target.value)}
                                    className="w-full flex h-10 border border-input px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 rounded-md bg-background"
                                    placeholder="e.g. 2462211"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none">To Roll Number</label>
                                <input
                                    type="text"
                                    pattern="[0-9]*"
                                    value={endRoll}
                                    onChange={(e) => setEndRoll(e.target.value)}
                                    className="w-full flex h-10 border border-input px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 rounded-md bg-background"
                                    placeholder="e.g. 2462299"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-md bg-red-500/10 text-red-500 text-sm flex items-center gap-2">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || (status?.status === 'running')}
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full shadow-lg shadow-primary/25"
                        >
                            {loading || (status?.status === 'running') ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Extracting...</>
                            ) : (
                                <><Play className="mr-2 h-4 w-4" /> Start Extraction</>
                            )}
                        </button>
                    </form>
                </CardContent>
            </Card>

            {(status || jobId) && (
                <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="bg-muted/30 border-b border-border/50">
                        <CardTitle className="flex justify-between items-center text-lg">
                            <span>Extraction Status</span>
                            {status?.status === 'running' && <span className="text-xs font-normal px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center gap-1.5"><Loader2 size={12} className="animate-spin" /> Running</span>}
                            {status?.status === 'completed' && <span className="text-xs font-normal px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 border border-green-500/20 flex items-center gap-1.5"><CheckCircle2 size={12} /> Completed</span>}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">
                        {!status ? (
                            <div className="flex justify-center items-center py-8 text-muted-foreground">
                                <Loader2 className="animate-spin h-6 w-6" />
                            </div>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm items-end mb-1">
                                        <span className="font-medium text-foreground">Progress</span>
                                        <span className="font-bold text-primary">{Math.round(status.progress || 0)}%</span>
                                    </div>
                                    <div className="h-3 w-full bg-muted rounded-full overflow-hidden flex">
                                        <div
                                            className="h-full bg-primary transition-all duration-500 ease-out"
                                            style={{ width: `${Math.round(status.progress || 0)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 text-center divide-x divide-border">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Total</p>
                                        <p className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/70">{status.total}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-green-600/80 dark:text-green-500/80 uppercase tracking-wider">Success</p>
                                        <p className="text-2xl font-bold text-green-600 dark:text-green-500">{status.completed}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-red-600/80 dark:text-red-500/80 uppercase tracking-wider">Failed</p>
                                        <p className="text-2xl font-bold text-red-600 dark:text-red-500">{status.failed}</p>
                                    </div>
                                </div>

                                {status.status === 'running' && (
                                    <div className="bg-muted/50 p-3 rounded-md text-sm text-center animate-pulse">
                                        Currently Fetching: <span className="font-mono ml-2 p-1 bg-background rounded">{status.current_roll}</span>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
