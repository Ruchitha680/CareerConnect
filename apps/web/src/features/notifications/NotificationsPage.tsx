import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Spinner } from "../../components/ui/Spinner";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../graphql/notifications";

export function NotificationsPage() {
  const { data, loading, error } = useNotificationsQuery();
  const [markRead, markReadState] = useMarkNotificationReadMutation();
  const [markAllRead, markAllState] = useMarkAllNotificationsReadMutation();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Application updates, interview reminders, and system messages.
          </p>
        </div>
        {data && data.notificationUnreadCount > 0 ? (
          <Button
            variant="secondary"
            disabled={markAllState.loading}
            onClick={() => void markAllRead()}
          >
            Mark all read
          </Button>
        ) : null}
      </div>

      {loading ? <Spinner label="Loading notifications" /> : null}
      {error ? <ErrorState message={error.message} /> : null}

      {data && data.notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Updates about your applications and interviews will appear here."
        />
      ) : null}

      {data && data.notifications.length > 0 ? (
        <div className="space-y-3">
          {data.notifications.map((notification) => (
            <Card
              key={notification.id}
              title={notification.title}
              description={new Date(notification.createdAt).toLocaleString()}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-slate-700 dark:text-slate-200">{notification.body}</p>
                  <p className="text-xs font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    {notification.type.replaceAll("_", " ")}
                  </p>
                </div>
                {notification.readAt ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">Read</span>
                ) : (
                  <Button
                    variant="ghost"
                    disabled={markReadState.loading}
                    onClick={() => void markRead({ variables: { id: notification.id } })}
                  >
                    Mark as read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
