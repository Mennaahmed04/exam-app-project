"use client";

import { useState } from "react";
import type { AuditLog } from "../types/audit-log-type";
import RowActions from "./row-actions";
import SortMenu from "./sort-menu";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

const actionTextColors: Record<string, string> = {
    UPDATE: "text-amber-700",
    CREATE: "text-emerald-600",
    DELETE: "text-red-600",
};

const roleTextColors: Record<string, string> = {
    SUPER_ADMIN: "text-red-600",
    ADMIN: "text-blue-600",
};

const formatRole = (role: string) =>
    role
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");



const AuditLogsTable = ({
    auditLogs,
    canView,
    canDelete,
}: {
    auditLogs: AuditLog[];
    canView: boolean;
    canDelete: boolean;
}) => {
    const [deletedAuditLogIds, setDeletedAuditLogIds] = useState<Set<string>>(() => new Set());
    const visibleAuditLogs = auditLogs.filter((log) => !deletedAuditLogIds.has(log.id));

    return (
        <div className="m-4 mt-0 border bg-white md:overflow-x-auto">
            {/* mobile cards */}
            <div className="md:hidden">
                <div className="flex items-center justify-between bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                    <span>Audit Entries</span>
                    <SortMenu />
                </div>

                {visibleAuditLogs.length === 0 && (
                    <p className="p-10 text-center text-sm text-gray-400">No audit logs found.</p>
                )}

                {visibleAuditLogs.map((log) => (
                    <article key={log.id} className="border-b p-4 last:border-b-0">
                        <div className="mb-3 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className={`wrap-break-word text-sm font-bold ${actionTextColors[log.action.toUpperCase()] ?? "text-gray-800"}`}>
                                    {log.action}
                                </p>
                                <span className="block text-xs text-gray-400">Method: {log.httpMethod}</span>
                            </div>
                            <RowActions
                                id={log.id}
                                canView={canView}
                                canDelete={canDelete}
                                onDeleted={(id) => setDeletedAuditLogIds((current) => new Set(current).add(id))}
                            />
                        </div>

                        <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                            <dt className="text-xs text-gray-400">User</dt>
                            <dd className="min-w-0">
                                <span className="block wrap-break-word font-medium text-gray-800">{log.actorUsername}</span>
                                <span className="block wrap-break-word text-xs text-gray-400">{log.actorEmail}</span>
                                <span className={`block text-xs ${roleTextColors[log.actorRole.toUpperCase()] ?? "text-gray-400"}`}>
                                    {formatRole(log.actorRole)}
                                </span>
                            </dd>

                            <dt className="text-xs text-gray-400">Entity</dt>
                            <dd className="min-w-0">
                                <p className="wrap-break-word text-sm text-gray-800 capitalize">{log.entityType}</p>
                                <Link href={`/admin/${log.entityType.toLowerCase()}/${log.entityId}`} className="wrap-break-word flex items-center gap-1 text-xs text-gray-400">
                                    {log.entityId} <ExternalLink size={14} />
                                </Link>
                            </dd>

                            <dt className="text-xs text-gray-400">Time</dt>
                            <dd className="min-w-0 text-sm text-gray-600">
                                <time dateTime={log.createdAt}>
                                    <span className="block">
                                        {new Date(log.createdAt).toLocaleTimeString("en-US", {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            second: "2-digit",
                                            hour12: true,
                                        })}
                                    </span>
                                    <span className="block text-xs text-gray-500">
                                        {new Date(log.createdAt).toLocaleDateString("en-US", {
                                            weekday: "long",
                                            month: "long",
                                            day: "numeric",
                                            year: "numeric",
                                        })}
                                    </span>
                                </time>
                            </dd>
                        </dl>
                    </article>
                ))}
            </div>

            {/* desktop table */}
            <div className="hidden md:block">
            {/* header */}
            <div className="grid min-w-5xl grid-cols-[minmax(7rem,0.8fr)_minmax(12rem,1.3fr)_minmax(16rem,2fr)_minmax(12rem,1.2fr)_3rem] items-center gap-6 bg-blue-600 px-6 py-2 text-sm font-medium text-white">
                <span>Action</span>
                <span>User</span>
                <span>Entity</span>
                <span>Time</span>
                <SortMenu />
            </div>

            {/* empty state */}
            {visibleAuditLogs.length === 0 && (
                <p className="p-10 text-center text-sm text-gray-400">No audit logs found.</p>
            )}

            {/* rows */}
            {visibleAuditLogs.map((log) => (
                <div key={log.id} className="grid min-w-5xl grid-cols-[minmax(7rem,0.8fr)_minmax(12rem,1.3fr)_minmax(16rem,2fr)_minmax(12rem,1.2fr)_3rem] items-center gap-6 border-b px-6 py-4 last:border-b-0">
                    <div className="min-w-0">
                        <p className={`wrap-break-word text-sm font-bold ${actionTextColors[log.action.toUpperCase()] ?? "text-gray-800"}`}>
                            {log.action}
                        </p>
                        <span className="block wrap-break-word text-xs text-gray-400 font-medium">Method: {log.httpMethod}</span>
                    </div>

                    <div className="min-w-0">
                        <span className="block wrap-break-word text-sm font-medium text-gray-800">
                            {log.actorUsername}
                        </span>
                        <span className="block wrap-break-word text-xs text-gray-400">{log.actorEmail}</span>
                        <span className={`block wrap-break-word text-xs ${roleTextColors[log.actorRole.toUpperCase()] ?? "text-gray-400"}`}>
                            {formatRole(log.actorRole)}
                        </span>
                    </div>

                    <div className="min-w-0">
                        <p className="wrap-break-word text-sm text-gray-800 capitalize">{log.entityType}</p>
                        <Link href={`/admin/${log.entityType.toLowerCase()}/${log.entityId}`} className="wrap-break-word text-xs text-gray-400 flex flex-row text-center gap-1">
                            {log.entityId} <ExternalLink size={14}/>
                        </Link>
                    </div>

                    <time dateTime={log.createdAt} className="text-sm text-gray-600">
                        <span className="block">
                            {new Date(log.createdAt).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                                hour12: true,
                            })}
                        </span>
                        <span className="block text-xs text-gray-500">
                            {new Date(log.createdAt).toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                            })}
                        </span>
                    </time>

                    <RowActions
                        id={log.id}
                        canView={canView}
                        canDelete={canDelete}
                        onDeleted={(id) => setDeletedAuditLogIds((current) => new Set(current).add(id))}
                    />
                </div>
            ))}
            </div>
        </div>
    );
};

export default AuditLogsTable;