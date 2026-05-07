package com.application.radriver.utils;

import android.app.AlertDialog;
import android.content.ComponentName;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.net.Uri;
import android.util.Log;
import com.application.radriver.R;
import java.util.ArrayList;
import java.util.List;

/* JADX INFO: loaded from: classes.dex */
public class BatteryOptimization {

    public interface OnBatteryOptimizationAccepted {
        void onBatteryOptimizationAccepted();
    }

    public interface OnBatteryOptimizationCanceled {
        void onBatteryOptimizationCanceled();
    }

    public static AlertDialog getBatteryOptimizationDialog(Context context) {
        return getBatteryOptimizationDialog(context, null, null);
    }

    public static AlertDialog getBatteryOptimizationDialog(final Context context, final OnBatteryOptimizationAccepted onBatteryOptimizationAccepted, OnBatteryOptimizationCanceled onBatteryOptimizationCanceled) {
        final ComponentName resolvableComponentName = getResolvableComponentName(context);
        return new AlertDialog.Builder(context).setTitle(R.string.dialog_battery_title).setMessage(R.string.dialog_battery_message).setPositiveButton(R.string.dialog_battery_button_positive, new DialogInterface.OnClickListener() { // from class: com.application.radriver.utils.BatteryOptimization.1
            @Override // android.content.DialogInterface.OnClickListener
            public void onClick(DialogInterface dialogInterface, int i) {
                OnBatteryOptimizationAccepted onBatteryOptimizationAccepted2 = onBatteryOptimizationAccepted;
                if (onBatteryOptimizationAccepted2 != null) {
                    onBatteryOptimizationAccepted2.onBatteryOptimizationAccepted();
                }
                Intent intent = new Intent();
                intent.setComponent(resolvableComponentName);
                intent.putExtra("package_name", context.getPackageName());
                intent.putExtra("package_label", context.getText(R.string.app_name));
                try {
                    context.startActivity(intent);
                    Log.d("myTag", "startActivity");
                } catch (Throwable unused) {
                    context.startActivity(new Intent("android.settings.SETTINGS"));
                    Log.d("myTag", "fallback");
                }
            }
        }).create();
    }

    public static boolean isBatteryOptimizationAvailable(Context context) {
        return getResolvableComponentName(context) != null;
    }

    private static ComponentName getResolvableComponentName(Context context) {
        new Intent("android.intent.action.MAIN", (Uri) null).addCategory("android.intent.category.LAUNCHER");
        for (ComponentName componentName : getComponentNames()) {
            Intent intent = new Intent();
            intent.setComponent(componentName);
            if (context.getPackageManager().resolveActivity(intent, 65536) != null) {
                return componentName;
            }
        }
        return null;
    }

    private static List<ComponentName> getComponentNames() {
        ArrayList arrayList = new ArrayList();
        arrayList.add(new ComponentName("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity"));
        arrayList.add(new ComponentName("com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"));
        arrayList.add(new ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"));
        arrayList.add(new ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"));
        arrayList.add(new ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.appcontrol.activity.StartupAppControlActivity"));
        arrayList.add(new ComponentName("com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"));
        arrayList.add(new ComponentName("com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"));
        arrayList.add(new ComponentName("com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"));
        arrayList.add(new ComponentName("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"));
        arrayList.add(new ComponentName("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.BgStartUpManager"));
        arrayList.add(new ComponentName("com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"));
        arrayList.add(new ComponentName("com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"));
        arrayList.add(new ComponentName("com.htc.pitroad", "com.htc.pitroad.landingpage.activity.LandingPageActivity"));
        arrayList.add(new ComponentName("com.asus.mobilemanager", "com.asus.mobilemanager.MainActivity"));
        arrayList.add(new ComponentName("com.android.settings", "com.android.settings.Settings$PowerUsageSummaryActivity"));
        return arrayList;
    }
}
