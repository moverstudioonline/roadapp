package com.application.radriver.ui;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;
import androidx.core.view.accessibility.AccessibilityEventCompat;
import com.application.radriver.R;
import com.application.radriver.views.base.BaseActivity;
import com.application.radriver.views.main.MainActivity;
import com.application.radriver.views.main.MainPresenter;
import com.application.radriver.views.main.MainView;

/* JADX INFO: loaded from: classes.dex */
public class RoadAssistanceWidget extends AppWidgetProvider {
    private static final String NOT_WORKING = "NOT_WORKING";
    private static final String OPEN_APP = "OPEN_APP";
    private static final String WORKING = "WORKING";
    private MainActivity activity;
    private MainPresenter presenter;
    private MainView view;

    @Override // android.appwidget.AppWidgetProvider
    public void onDisabled(Context context) {
    }

    @Override // android.appwidget.AppWidgetProvider
    public void onEnabled(Context context) {
    }

    @Override // android.appwidget.AppWidgetProvider
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] iArr) {
        PendingIntent activity;
        PendingIntent activity2;
        RemoteViews remoteViews = new RemoteViews(context.getPackageName(), R.layout.road_assistance_widget);
        ComponentName componentName = new ComponentName(context, (Class<?>) RoadAssistanceWidget.class);
        remoteViews.setOnClickPendingIntent(R.id.btnnotworking, getPendingSelfIntent(context, NOT_WORKING));
        remoteViews.setOnClickPendingIntent(R.id.btnworking, getPendingSelfIntent(context, WORKING));
        remoteViews.setViewVisibility(R.id.btnnotworking, 8);
        remoteViews.setViewVisibility(R.id.btnworking, 8);
        Intent intent = new Intent(context, (Class<?>) BaseActivity.class);
        intent.setAction(NOT_WORKING);
        if (Build.VERSION.SDK_INT >= 31) {
            activity = PendingIntent.getActivity(context, 0, intent, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL);
        } else {
            activity = PendingIntent.getActivity(context, 0, intent, 0);
        }
        remoteViews.setOnClickPendingIntent(R.id.btnnotworking, activity);
        Intent intent2 = new Intent(context, (Class<?>) BaseActivity.class);
        intent2.setAction(WORKING);
        remoteViews.setOnClickPendingIntent(R.id.btnworking, PendingIntent.getActivity(context, 0, intent2, 0));
        Intent intent3 = new Intent(context, (Class<?>) MainActivity.class);
        if (Build.VERSION.SDK_INT >= 31) {
            activity2 = PendingIntent.getActivity(context, 0, intent3, AccessibilityEventCompat.TYPE_VIEW_TARGETED_BY_SCROLL);
        } else {
            activity2 = PendingIntent.getActivity(context, 0, intent3, 0);
        }
        remoteViews.setOnClickPendingIntent(R.id.textopenapp, activity2);
        appWidgetManager.updateAppWidget(componentName, remoteViews);
    }

    protected PendingIntent getPendingSelfIntent(Context context, String str) {
        Intent intent = new Intent(context, getClass());
        intent.setAction(str);
        return PendingIntent.getBroadcast(context, 0, intent, 0);
    }

    @Override // android.appwidget.AppWidgetProvider, android.content.BroadcastReceiver
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
    }
}
