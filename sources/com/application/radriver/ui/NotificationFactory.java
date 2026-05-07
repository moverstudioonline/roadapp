package com.application.radriver.ui;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.accessibility.AccessibilityEventCompat;
import com.application.radriver.R;
import com.application.radriver.utils.Constants;
import com.application.radriver.views.main.MainActivity;

/* JADX INFO: loaded from: classes.dex */
public class NotificationFactory {
    private static final int NOTIFICATION_ID = 622;
    private final Context context;
    private final NotificationManagerCompat manager;

    public static int getNotificationId() {
        return 622;
    }

    public NotificationFactory(Context context) {
        this.context = context;
        this.manager = NotificationManagerCompat.from(context);
        createNotificationChannel();
    }

    private NotificationCompat.Builder getNotificationCompatBuilder(String str, String str2, int i, Boolean bool) {
        if (bool.booleanValue()) {
            Uri uri = Uri.parse("android.resource://" + this.context.getPackageName() + "/2131820544");
            MediaPlayer mediaPlayer = new MediaPlayer();
            try {
                mediaPlayer.setDataSource(this.context, uri);
                mediaPlayer.setAudioStreamType(5);
                mediaPlayer.prepare();
                mediaPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { // from class: com.application.radriver.ui.NotificationFactory$$ExternalSyntheticLambda4
                    @Override // android.media.MediaPlayer.OnCompletionListener
                    public final void onCompletion(MediaPlayer mediaPlayer2) {
                        mediaPlayer2.release();
                    }
                });
                mediaPlayer.start();
            } catch (Throwable th) {
                th.printStackTrace();
            }
        }
        NotificationCompat.Builder contentText = new NotificationCompat.Builder(this.context, Constants.CHANNEL_ID).setContentTitle(str).setContentText(str2);
        contentText.setSmallIcon(i);
        contentText.setColor(ContextCompat.getColor(this.context, R.color.colorPrimary));
        return contentText;
    }

    public void notify(int i, String str, String str2, boolean z, int i2, boolean z2, String str3) {
        NotificationCompat.Builder notificationCompatBuilder = getNotificationCompatBuilder(str, str2, i2, false);
        notificationCompatBuilder.setPriority(z ? 2 : 0);
        if (z2) {
            notificationCompatBuilder.setStyle(new NotificationCompat.BigTextStyle().bigText(str2));
        }
        if (str3 != null) {
            notificationCompatBuilder.setGroup(str3);
        }
        this.manager.notify(i, notificationCompatBuilder.build());
    }

    public void notify(int i, String str, String str2, boolean z, boolean z2, String str3) {
        notify(i, str, str2, z, R.mipmap.ic_launcher_foreground_transparent, z2, str3);
    }

    public void notifyWithActions(int i, String str, String str2, boolean z, boolean z2, String str3, String str4, PendingIntent pendingIntent, NotificationCompat.Action[] actionArr, Boolean bool) {
        this.manager.notify(i, generateNotificationWithActions(str, str2, z, z2, str3, str4, pendingIntent, actionArr, bool));
    }

    public Notification generateNotificationWithActions(String str, String str2, boolean z, boolean z2, String str3, String str4, PendingIntent pendingIntent, NotificationCompat.Action[] actionArr, Boolean bool) {
        if (bool.booleanValue()) {
            ((PowerManager) this.context.getSystemService("power")).newWakeLock(268435482, "ra:notify").acquire(600000L);
        }
        NotificationCompat.Builder notificationCompatBuilder = getNotificationCompatBuilder(str, str2, R.mipmap.ic_launcher_foreground_transparent, bool);
        notificationCompatBuilder.setOngoing(z2);
        if (str3 != null) {
            notificationCompatBuilder.setCategory(str3);
        }
        if (str4 != null) {
            notificationCompatBuilder.setGroup(str4);
        }
        if (z) {
            notificationCompatBuilder.setStyle(new NotificationCompat.BigTextStyle().bigText(str2));
        }
        if (actionArr != null) {
            for (NotificationCompat.Action action : actionArr) {
                notificationCompatBuilder.addAction(action);
            }
        }
        notificationCompatBuilder.setContentIntent(pendingIntent);
        notificationCompatBuilder.setAutoCancel(true);
        if (bool.booleanValue()) {
            notificationCompatBuilder.setPriority(0);
            notificationCompatBuilder.setDefaults(4);
            notificationCompatBuilder.setVisibility(1);
        } else {
            notificationCompatBuilder.setPriority(-1);
        }
        return notificationCompatBuilder.build();
    }

    public void hide(int i) {
        this.manager.cancel(i);
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel notificationChannelM = NotificationFactory$$ExternalSyntheticApiModelOutline0.m(Constants.CHANNEL_ID, Constants.CHANNEL_NAME, 2);
            notificationChannelM.setDescription(Constants.CHANNEL_DESCRIPTION);
            NotificationManager notificationManager = (NotificationManager) this.context.getSystemService(NotificationManager.class);
            if (notificationManager != null) {
                notificationManager.createNotificationChannel(notificationChannelM);
            }
        }
    }

    public static Notification getNotification(Context context, Boolean bool) {
        PendingIntent activity;
        PendingIntent broadcast;
        Intent intent = new Intent(context.getApplicationContext(), (Class<?>) MainActivity.class);
        intent.setFlags(603979776);
        if (Build.VERSION.SDK_INT >= 31) {
            activity = PendingIntent.getActivity(context.getApplicationContext(), 0, intent, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL);
        } else {
            activity = PendingIntent.getActivity(context.getApplicationContext(), 0, intent, 0);
        }
        PendingIntent pendingIntent = activity;
        Intent intent2 = new Intent();
        intent2.setAction(Constants.ACTION_CLOSE_APP);
        if (Build.VERSION.SDK_INT >= 31) {
            broadcast = PendingIntent.getBroadcast(context.getApplicationContext(), 1, intent2, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL);
        } else {
            broadcast = PendingIntent.getBroadcast(context.getApplicationContext(), 1, intent2, 0);
        }
        return new NotificationFactory(context).generateNotificationWithActions(context.getResources().getString(R.string.app_name), context.getResources().getString(R.string.working_service), true, true, NotificationCompat.CATEGORY_SERVICE, Constants.NOTIFICATION_LOCATION_GROUP_ID, pendingIntent, new NotificationCompat.Action[]{new NotificationCompat.Action(R.drawable.ic_close_app, context.getResources().getString(R.string.close), broadcast)}, bool);
    }
}
