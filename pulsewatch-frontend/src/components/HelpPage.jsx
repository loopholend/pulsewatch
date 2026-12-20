import React from 'react';
import {
    HelpCircle, Activity, Bell, Shield, Globe, Wrench,
    LayoutDashboard, ShieldAlert, Settings, CheckCircle2, Clock
} from 'lucide-react';

const HelpPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-start sm:items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0">
                        <HelpCircle className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Help & Documentation</h1>
                        <p className="text-gray-600 mt-1 text-sm leading-relaxed">
                            A simple guide to how PulseWatch watches your websites and APIs 24/7, warns you when something breaks, and keeps your users informed.
                        </p>
                    </div>
                </div>

                {/* Plain-English Overview */}
                <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-7 shadow-sm space-y-4">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Activity className="w-5 h-5 text-blue-400" />
                        What does PulseWatch do in plain English?
                    </h2>
                    <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">
                        Think of PulseWatch as an automatic watchdog for any website, backend server, or API link you care about.
                        Instead of checking manually whether your site is working, PulseWatch visits each link you add every 30–60 seconds,
                        measures how fast it responds, verifies the page content is valid, and immediately notifies you by Email or Slack if it goes down.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-xs">
                        <div className="bg-white/10 border border-white/10 rounded-xl p-3">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold mb-1">UP</span>
                            <p className="text-slate-300">Your site responded fast with the expected status and passed all content checks.</p>
                        </div>
                        <div className="bg-white/10 border border-white/10 rounded-xl p-3">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-bold mb-1">DOWN</span>
                            <p className="text-slate-300">Checks failed 3 times in a row (timeout, server error, or bad response). An incident opens.</p>
                        </div>
                        <div className="bg-white/10 border border-white/10 rounded-xl p-3">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold mb-1">MAINTENANCE</span>
                            <p className="text-slate-300">You scheduled planned maintenance, so failure alerts are paused while updates run.</p>
                        </div>
                        <div className="bg-white/10 border border-white/10 rounded-xl p-3">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-slate-500/30 text-slate-200 font-bold mb-1">PENDING / UNKNOWN</span>
                            <p className="text-slate-300">Just created and waiting ~5 seconds for its first check, or currently paused.</p>
                        </div>
                    </div>
                </div>

                {/* Step-by-Step Guide for First-Time Users */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900 mb-5">Step-by-Step: How to Use This Website</h2>
                    <ol className="relative border-l-2 border-blue-100 ml-3 space-y-6">
                        <li className="ml-6">
                            <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full -left-3.5 text-xs font-bold">1</span>
                            <h3 className="font-bold text-gray-900 text-sm">Add a Monitor (Monitors tab)</h3>
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                Open <strong>Monitors</strong> and click <strong>Create Monitor</strong>. Paste any public web address (for example <code className="bg-gray-100 px-1.5 py-0.5 rounded">https://example.com</code>),
                                pick how often PulseWatch should check it (e.g., every 60 seconds), and save. The first live check runs in ~5 seconds.
                            </p>
                        </li>
                        <li className="ml-6">
                            <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full -left-3.5 text-xs font-bold">2</span>
                            <h3 className="font-bold text-gray-900 text-sm">Watch Live Health & Charts (Dashboard tab)</h3>
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                Visit <strong>Dashboard</strong> to see overall counts (Total, Up, Down, Maintenance, Open Incidents).
                                Click any monitor under <strong>Metrics Explorer</strong> to inspect its 30-day uptime %, average latency, P95 latency (slowest 5% of checks), error rate, and 24-hour graphs.
                            </p>
                        </li>
                        <li className="ml-6">
                            <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full -left-3.5 text-xs font-bold">3</span>
                            <h3 className="font-bold text-gray-900 text-sm">Turn On Email or Slack Notifications (Alert Rules tab)</h3>
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                Open <strong>Alert Rules</strong> and click <strong>Create Rule</strong>. Choose a monitor, pick whether to notify when it goes <em>Down</em> or <em>Recovers</em>, enter your email address (or Slack webhook URL),
                                and click <strong>Send Test Email</strong> to verify delivery immediately.
                            </p>
                        </li>
                        <li className="ml-6">
                            <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full -left-3.5 text-xs font-bold">4</span>
                            <h3 className="font-bold text-gray-900 text-sm">Manage Outages (Incidents tab)</h3>
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                If a site fails 3 checks in a row, PulseWatch opens an incident automatically. Under <strong>Incidents</strong>, you can see the exact error reason (Timeout, DNS Failure, SSL Error, or wrong HTTP code),
                                click <strong>Acknowledge</strong> to mark you are investigating, or click <strong>Resolve Incident</strong>—and once your site recovers on its own, PulseWatch resolves it automatically.
                            </p>
                        </li>
                        <li className="ml-6">
                            <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full -left-3.5 text-xs font-bold">5</span>
                            <h3 className="font-bold text-gray-900 text-sm">Share Status with Users (Status Pages tab)</h3>
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                Open <strong>Status Pages</strong>, create a page with a clean slug (such as <code className="bg-gray-100 px-1.5 py-0.5 rounded">/status/my-app</code>), and select which monitors appear.
                                Anyone with that link can view live service uptime without needing a PulseWatch account.
                            </p>
                        </li>
                    </ol>
                </div>

                {/* Feature Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-2.5">
                        <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                            <LayoutDashboard className="w-5 h-5" />
                            <span>Metrics Explained Simply</span>
                        </div>
                        <ul className="text-xs text-gray-600 space-y-2 leading-relaxed">
                            <li><strong>Uptime (30d):</strong> Percentage of checks over the last 30 days that succeeded.</li>
                            <li><strong>Average Latency:</strong> Typical response speed in milliseconds (1000ms = 1 second).</li>
                            <li><strong>P95 Latency:</strong> Speed threshold that 95% of checks beat—useful for spotting intermittent slowdowns.</li>
                            <li><strong>Error Rate:</strong> Percentage of checks that failed out of total checks in the last 30 days.</li>
                        </ul>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-2.5">
                        <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                            <Shield className="w-5 h-5" />
                            <span>Response Assertions (Extra Safety Checks)</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Sometimes a broken server still replies with HTTP <code className="bg-gray-100 px-1 rounded">200 OK</code> alongside a blank error page.
                            Inside a monitor’s detail page, open <strong>Assertions</strong> to verify the page body actually contains expected text (e.g., <code className="bg-gray-100 px-1 rounded">"status":"ok"</code>)
                            or does <em>not</em> contain words like <code className="bg-gray-100 px-1 rounded">Database Error</code>.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-2.5">
                        <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
                            <Wrench className="w-5 h-5" />
                            <span>Maintenance Windows</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Planning a server restart or deployment? Open the monitor in <strong>Monitors</strong>, click <strong>Schedule</strong> inside <strong>Maintenance Windows</strong>,
                            and enter your start/end times in your local timezone. While that window is active, the monitor switches to <strong>MAINTENANCE</strong>,
                            increases the Dashboard <strong>Maintenance</strong> count, and stops opening false downtime incidents or sending alerts.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-2.5">
                        <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
                            <Bell className="w-5 h-5" />
                            <span>Alert Cooldowns & Email/Slack Delivery</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                            <strong>Cooldown (minutes)</strong> prevents inbox flooding: once PulseWatch emails you about a failure, it waits until the cooldown expires before sending another alert for the same monitor.
                            Recovery alerts (<em>When a service recovers</em>) always send immediately without waiting. You can inspect every delivery result inside <strong>Alert Delivery History</strong>.
                        </p>
                    </div>
                </div>

                {/* Common Questions / Troubleshooting */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        Common Questions
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                            <p className="font-bold text-gray-900 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-blue-500" />
                                Why do all timestamps show my local time?
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                Servers store timestamps in UTC and the browser converts them automatically into your local timezone so elapsed counters ("Checked 12s ago") and maintenance schedules match your clock.
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                            <p className="font-bold text-gray-900 flex items-center gap-1.5">
                                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                                What happens if I delete a monitor?
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                Deleting a monitor from <strong>Monitors → Delete</strong> immediately stops scheduled checks and hides that monitor from the Dashboard, Recent Incidents, and Incidents Log.
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                            <p className="font-bold text-gray-900 flex items-center gap-1.5">
                                <Settings className="w-3.5 h-3.5 text-purple-500" />
                                How do I change or reset my password?
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                You do not need your old password. Use <strong>Forgot password?</strong> on the Login screen or go to <strong>Settings → Account Profile</strong> and click <strong>Send Verification Code</strong> to verify via a 6-digit email code.
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                            <p className="font-bold text-gray-900 flex items-center gap-1.5">
                                <Globe className="w-3.5 h-3.5 text-emerald-500" />
                                Can I pause monitoring without deleting?
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                Yes! Open any monitor in <strong>Monitors</strong> and click <strong>Pause</strong>. All historical latency charts and settings remain preserved until you click <strong>Resume</strong>.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpPage;
