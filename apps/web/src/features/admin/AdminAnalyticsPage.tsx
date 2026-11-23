import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import { useAdminAnalyticsQuery } from "../graphql/workspace";
import { useEngagementAnalyticsQuery } from "../graphql/notifications";

export function AdminAnalyticsPage() {
  const jobs = useAdminAnalyticsQuery();
  const engagement = useEngagementAnalyticsQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform analytics</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Job activity from the Java service and engagement trends from the Node API.
        </p>
      </div>

      {jobs.loading || engagement.loading ? <Spinner label="Loading analytics" /> : null}
      {jobs.error ? <ErrorState message={jobs.error.message} /> : null}
      {engagement.error ? <ErrorState message={engagement.error.message} /> : null}

      {jobs.data ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Jobs" description="All postings">
              <p className="text-3xl font-bold">{jobs.data.adminAnalytics.jobs}</p>
            </Card>
            <Card title="Published jobs" description="Visible to seekers">
              <p className="text-3xl font-bold">{jobs.data.adminAnalytics.publishedJobs}</p>
            </Card>
            <Card title="Reported jobs" description="Awaiting moderation">
              <p className="text-3xl font-bold">{jobs.data.adminAnalytics.reportedJobs}</p>
            </Card>
            <Card title="Applications" description="Across the platform">
              <p className="text-3xl font-bold">{jobs.data.adminAnalytics.applications}</p>
            </Card>
            <Card title="Interviews" description="Scheduled and completed">
              <p className="text-3xl font-bold">{jobs.data.adminAnalytics.interviews}</p>
            </Card>
            {engagement.data ? (
              <Card title="Notifications" description="Sent across the platform">
                <p className="text-3xl font-bold">
                  {engagement.data.engagementAnalytics.notificationsTotal}
                </p>
              </Card>
            ) : null}
          </div>

          <Card title="Applications by stage" description="Counts from the jobs database">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={jobs.data.adminAnalytics.applicationsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="key" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {jobs.data.adminAnalytics.applicationsByStatus.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
                >
                  <span className="font-medium">{item.key}</span>
                  <span>{item.count}</span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}

      {engagement.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card title="Unread notifications" description="Awaiting review">
              <p className="text-3xl font-bold">
                {engagement.data.engagementAnalytics.unreadNotifications}
              </p>
            </Card>
            <Card title="Registered devices" description="Push notification recipients">
              <p className="text-3xl font-bold">
                {engagement.data.engagementAnalytics.deviceTokens}
              </p>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Notifications by type" description="Recent platform messages">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={engagement.data.engagementAnalytics.notificationsByType}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="key" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0ea5e9" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title="Activity events" description="Last seven days">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={engagement.data.engagementAnalytics.eventsByDay}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="key" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
