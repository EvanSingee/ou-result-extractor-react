import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Users, BookOpen, AlertCircle, Award } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

export function Dashboard() {
    const [stats, setStats] = useState(null);
    const [charts, setCharts] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, chartsRes] = await Promise.all([
                    axios.get(`${API_BASE}/analytics/stats`),
                    axios.get(`${API_BASE}/analytics/charts`)
                ]);
                setStats(statsRes.data);
                setCharts(chartsRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="flex h-[50vh] items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
    }

    if (!stats || stats.total === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                <div className="bg-muted p-6 rounded-full">
                    <AlertCircle className="h-12 w-12 text-muted-foreground" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">No Data Available</h2>
                    <p className="text-muted-foreground mt-2 max-w-md">Extract some results first using the Extract tool to populate the analytics dashboard.</p>
                </div>
            </div>
        );
    }

    const COLORS = ['#ef4444', '#10b981']; // Red for Fail, Green for Pass

    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700 fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
                <p className="text-muted-foreground mt-2">Overview of student performance metrics.</p>
            </div>

            {/* Top Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-t-4 border-t-primary/50 shadow-sm hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.total}</div>
                    </CardContent>
                </Card>
                <Card className="border-t-4 border-t-green-500/50 shadow-sm hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Pass Percentage</CardTitle>
                        <CheckCircleIcon className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600 dark:text-green-500">{stats.pass_pct}%</div>
                    </CardContent>
                </Card>
                <Card className="border-t-4 border-t-red-500/50 shadow-sm hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Fail Percentage</CardTitle>
                        <CrossCircleIcon className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-600 dark:text-red-500">{stats.fail_pct}%</div>
                    </CardContent>
                </Card>
                <Card className="border-t-4 border-t-purple-500/50 shadow-sm hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Average Marks</CardTitle>
                        <BookOpen className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.avg_marks}</div>
                        <p className="text-xs text-muted-foreground mt-1 text-right">High: {stats.highest} | Low: {stats.lowest}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                {/* Pass/Fail Pie Chart */}
                <Card className="lg:col-span-3 hover:shadow-md transition-all">
                    <CardHeader>
                        <CardTitle>Pass vs Fail Ratio</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={charts.pass_fail}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="count"
                                        nameKey="status"
                                        stroke="none"
                                    >
                                        {charts.pass_fail.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.status === 'PASSED' ? '#10b981' : '#ef4444'} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
                                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Marks Distribution Histogram */}
                <Card className="lg:col-span-4 hover:shadow-md transition-all">
                    <CardHeader>
                        <CardTitle>Marks Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.marks_distribution}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                    <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                                        cursor={{ fill: 'hsl(var(--muted))' }}
                                    />
                                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Top 10 Rankers */}
            <Card className="hover:shadow-md transition-all">
                <CardHeader className="flex flex-row items-center gap-2">
                    <Award className="text-yellow-500 h-5 w-5" />
                    <CardTitle>Top 10 Rankers</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                                <tr>
                                    <th className="px-6 py-3 rounded-tl-md">Rank</th>
                                    <th className="px-6 py-3">Roll Number</th>
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3 text-right rounded-tr-md">Total Marks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {charts.top_rankers.map((student, i) => (
                                    <tr key={student.roll_number} className="bg-background border-b border-border hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-bold">#{i + 1}</td>
                                        <td className="px-6 py-4 font-mono">{student.roll_number}</td>
                                        <td className="px-6 py-4 font-medium">{student.name}</td>
                                        <td className="px-6 py-4 text-right font-bold text-primary">{student.total_marks}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Icons
function CheckCircleIcon(props) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
    )
}

function CrossCircleIcon(props) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
    )
}
