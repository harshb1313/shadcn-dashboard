'use client'
import React, { useMemo, useState, useEffect } from "react";
import { Search } from "lucide-react";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend,
} from "recharts";

interface Metric {
    id: number;
    title: string;
    value: string;
    change: string;
    icon: string;
}

interface ChartData {
    name: string;
    revenue: number;
    users: number;
}

interface Sale {
    id: number;
    customer: string;
    date: string;
    amount: string;
    status: 'pending' | 'completed' | 'refunded';
}

interface PieData {
    name: string;
    value: number;
}

interface SortBy {
    key: keyof Sale;
    dir: 'asc' | 'desc';
}

type SaleStatus = 'pending' | 'completed' | 'refunded';
type TabName = 'overview' | 'analytics' | 'reports' | 'notifications';

const metrics: Metric[] = [
    { id: 1, title: "Total Revenue", value: "$124,120", change: "+8.2%", icon: "$" },
    { id: 2, title: "Active Users", value: "8,512", change: "+1.4%", icon: "user" },
    { id: 3, title: "New Sales", value: "1,232", change: "-2.1%", icon: "shopping" },
    { id: 4, title: "Active Now", value: "321", change: "+12%", icon: "zap" },
];

const chartLineData: ChartData[] = [
    { name: "Jan", revenue: 4000, users: 2400 },
    { name: "Feb", revenue: 3000, users: 1398 },
    { name: "Mar", revenue: 2000, users: 9800 },
    { name: "Apr", revenue: 2780, users: 3908 },
    { name: "May", revenue: 1890, users: 4800 },
    { name: "Jun", revenue: 2390, users: 3800 },
    { name: "Jul", revenue: 3490, users: 4300 },
];

const sales: Sale[] = new Array(23).fill(0).map((_, i) => ({
    id: i + 1,
    customer: `Customer ${i + 1}`,
    date: `2025-0${Math.floor(i / 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
    amount: (Math.round(Math.random() * 90000) / 100).toFixed(2),
    status: (["pending", "completed", "refunded"] as const)[i % 3],
}));

const pieData: PieData[] = [
    { name: "Desktop", value: 400 },
    { name: "Mobile", value: 300 },
    { name: "Tablet", value: 300 },
];
const COLORS = ["#8884d8", "#82ca9d", "#ffc658"];

export default function DashboardSingleFile() {
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
    const [isDark, setIsDark] = useState<boolean>(false);
    const [query, setQuery] = useState<string>("");
    const [sortBy, setSortBy] = useState<SortBy>({ key: "id", dir: "asc" });
    const [page, setPage] = useState<number>(1);
    const [activeTab, setActiveTab] = useState<TabName>("overview");
    const perPage = 8;

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle("dark", isDark);
        }
    }, [isDark]);

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();
        let arr = sales.filter(
            (s) => s.customer.toLowerCase().includes(q) || s.status.toLowerCase().includes(q)
        );

        arr = arr.sort((a, b) => {
            const k = sortBy.key;
            let left: string | number = a[k];
            let right: string | number = b[k];
            
            if (k === "amount") {
                left = parseFloat(left as string);
                right = parseFloat(right as string);
            }
            if (k === "id") {
                left = left as number;
                right = right as number;
            }
            
            if (left < right) return sortBy.dir === "asc" ? -1 : 1;
            if (left > right) return sortBy.dir === "asc" ? 1 : -1;
            return 0;
        });

        return arr;
    }, [query, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    function toggleSort(key: keyof Sale): void {
        setSortBy((s) => {
            if (s.key === key) return { key, dir: s.dir === "asc" ? "desc" : "asc" };
            return { key, dir: "asc" };
        });
    }

    function handleDownload(): void {
        console.log("Export started - Preparing CSV export...");
    }

    function handleToast(title: string, description: string): void {
        console.log(`${title}: ${description}`);
    }

    const getBadgeClass = (status: SaleStatus): string => {
        const baseClasses = "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium";
        switch (status) {
            case "completed":
                return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`;
            case "pending":
                return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200`;
            case "refunded":
                return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`;
            default:
                return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200`;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="flex">
                <aside className={`h-screen transition-all duration-200 ${sidebarOpen ? "w-64" : "w-16"} bg-white dark:bg-slate-800 border-r dark:border-slate-700 fixed left-0 top-0 z-20`}>
                    <div className="h-full flex flex-col">
                        <div className="p-4 flex items-center gap-3">
                            <div className="flex-1">
                                <h3 className={`text-lg font-bold ${sidebarOpen ? "" : "sr-only"}`}>Acme Dashboard</h3>
                            </div>
                            <button
                                onClick={() => setSidebarOpen((s) => !s)}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
                            >
                                {sidebarOpen ? "‹" : "›"}
                            </button>
                        </div>

                        <nav className="flex-1 p-4 space-y-2 overflow-auto">
                            <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-left">
                                <span className="w-6 h-6 bg-slate-200 dark:bg-slate-600 rounded-md flex-shrink-0" />
                                <span className={`${sidebarOpen ? "" : "sr-only"}`}>Overview</span>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-left">
                                <span className="w-6 h-6 bg-slate-200 dark:bg-slate-600 rounded-md flex-shrink-0" />
                                <span className={`${sidebarOpen ? "" : "sr-only"}`}>Analytics</span>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-left">
                                <span className="w-6 h-6 bg-slate-200 dark:bg-slate-600 rounded-md flex-shrink-0" />
                                <span className={`${sidebarOpen ? "" : "sr-only"}`}>Reports</span>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-md opacity-60 cursor-not-allowed text-left">
                                <span className="w-6 h-6 bg-slate-200 dark:bg-slate-600 rounded-md flex-shrink-0" />
                                <span className={`${sidebarOpen ? "" : "sr-only"}`}>Notifications</span>
                                {sidebarOpen && (
                                    <span className="ml-auto bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs px-2 py-1 rounded-full">
                                        Soon
                                    </span>
                                )}
                            </button>
                        </nav>

                        <div className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-medium">JB</span>
                                </div>
                                <div className={`${sidebarOpen ? "block" : "sr-only"}`}>
                                    <div className="text-sm font-medium">Jordan Bell</div>
                                    <div className="text-xs text-slate-500">Product Owner</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <main className={`flex-1 transition-all duration-200 min-h-screen ${sidebarOpen ? "ml-64" : "ml-16"}`}>
                    <header className="sticky top-0 z-10 bg-white dark:bg-slate-800 border-b dark:border-slate-700 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <h2 className="text-xl font-bold">Overview</h2>
                            <div className="hidden md:flex items-center gap-2">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search sales or customer..."
                                        className="pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                className="px-3 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700"
                                onClick={() => { setIsDark((d) => !d); }}
                            >
                                {isDark ? "Light" : "Dark"}
                            </button>
                            <button
                                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                onClick={() => { handleDownload(); }}
                            >
                                Download
                            </button>
                            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium">JB</span>
                            </div>
                        </div>
                    </header>

                    <div className="p-6 space-y-6">
                        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {metrics.map((m) => (
                                <div key={m.id} className="bg-white dark:bg-slate-800 p-6 rounded-lg border dark:border-slate-700">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">{m.title}</h3>
                                        <span className={`text-xs font-medium ${m.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                            {m.change}
                                        </span>
                                    </div>
                                    <div className="text-2xl font-bold">{m.value}</div>
                                    <div className="text-xs text-slate-500 mt-1">vs last period</div>
                                </div>
                            ))}
                        </section>

                        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-lg border dark:border-slate-700">
                                <h3 className="text-lg font-semibold mb-4">Revenue & Users (Monthly)</h3>
                                <div style={{ height: 300 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartLineData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                                            <Line type="monotone" dataKey="users" stroke="#82ca9d" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border dark:border-slate-700">
                                <h3 className="text-lg font-semibold mb-4">Device Split</h3>
                                <div style={{ height: 300 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                innerRadius={40}
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <div className="bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700">
                                <div className="border-b dark:border-slate-700">
                                    <nav className="flex space-x-8 p-4">
                                        {(["overview", "analytics", "reports", "notifications"] as const).map((tab) => (
                                            <button
                                                key={tab}
                                                onClick={() => tab !== "notifications" && setActiveTab(tab)}
                                                className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${activeTab === tab
                                                        ? "border-blue-500 text-blue-600"
                                                        : tab === "notifications"
                                                            ? "border-transparent text-slate-400 cursor-not-allowed"
                                                            : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                                                    }`}
                                                disabled={tab === "notifications"}
                                            >
                                                {tab}
                                                {tab === "notifications" && (
                                                    <span className="ml-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs px-2 py-1 rounded-full">
                                                        Soon
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </nav>
                                </div>

                                <div className="p-6">
                                    {activeTab === "overview" && (
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4">Recent Sales</h3>
                                            <div className="overflow-x-auto">
                                                <table className="w-full">
                                                    <thead>
                                                        <tr className="border-b dark:border-slate-700">
                                                            <th
                                                                onClick={() => toggleSort("id")}
                                                                className="text-left p-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                                                            >
                                                                # {sortBy.key === "id" && (sortBy.dir === "asc" ? "↑" : "↓")}
                                                            </th>
                                                            <th
                                                                onClick={() => toggleSort("customer")}
                                                                className="text-left p-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                                                            >
                                                                Customer {sortBy.key === "customer" && (sortBy.dir === "asc" ? "↑" : "↓")}
                                                            </th>
                                                            <th
                                                                onClick={() => toggleSort("date")}
                                                                className="text-left p-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                                                            >
                                                                Date {sortBy.key === "date" && (sortBy.dir === "asc" ? "↑" : "↓")}
                                                            </th>
                                                            <th
                                                                onClick={() => toggleSort("amount")}
                                                                className="text-left p-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                                                            >
                                                                Amount {sortBy.key === "amount" && (sortBy.dir === "asc" ? "↑" : "↓")}
                                                            </th>
                                                            <th className="text-left p-2">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {pageItems.map((s) => (
                                                            <tr key={s.id} className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700">
                                                                <td className="p-2">{s.id}</td>
                                                                <td className="p-2">{s.customer}</td>
                                                                <td className="p-2">{s.date}</td>
                                                                <td className="p-2">${s.amount}</td>
                                                                <td className="p-2">
                                                                    <span className={getBadgeClass(s.status)}>
                                                                        {s.status}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div className="flex items-center justify-between mt-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        className="px-3 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                                        disabled={page === 1}
                                                    >
                                                        Previous
                                                    </button>
                                                    <button
                                                        className="px-3 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                                        disabled={page === totalPages}
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                                <div className="text-sm text-slate-500">
                                                    Page {page} of {totalPages} ({filtered.length} items)
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === "analytics" && (
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4">Analytics Overview</h3>
                                            <div style={{ height: 300 }}>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={chartLineData}>
                                                        <CartesianGrid strokeDasharray="3 3" />
                                                        <XAxis dataKey="name" />
                                                        <YAxis />
                                                        <Tooltip />
                                                        <Legend />
                                                        <Bar dataKey="revenue" fill="#8884d8" />
                                                        <Bar dataKey="users" fill="#82ca9d" />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === "reports" && (
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4">Reports</h3>
                                            <div className="flex gap-2">
                                                <button
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                                    onClick={() => handleDownload()}
                                                >
                                                    Export CSV
                                                </button>
                                                <button
                                                    className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700"
                                                    onClick={() => handleToast("Refreshed", "Data refreshed successfully")}
                                                >
                                                    Refresh
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        <footer className="text-xs text-slate-500 py-6 text-center">
                            © {new Date().getFullYear()} Acme — Dashboard Demo
                        </footer>
                    </div>
                </main>
            </div>
        </div>
    );
}