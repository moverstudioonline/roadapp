package com.application.radriver.views.main;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.app.PendingIntent;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.IntentSender;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ProgressBar;
import android.widget.TableRow;
import android.widget.TextView;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.widget.Toolbar;
import androidx.core.app.NotificationCompat;
import com.application.radriver.BuildConfig;
import com.application.radriver.R;
import com.application.radriver.receivers.LocationReceiver;
import com.application.radriver.receivers.SocketReceiver;
import com.application.radriver.receivers.TurnOffAppReceiver;
import com.application.radriver.services.SocketService;
import com.application.radriver.ui.DrawerFactory;
import com.application.radriver.ui.NotificationFactory;
import com.application.radriver.utils.Constants;
import com.application.radriver.utils.Functions;
import com.application.radriver.views.base.BaseActivity;
import com.application.radriver.views.login.LoginActivity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.ResolvableApiException;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.LocationSettingsRequest;
import com.google.android.gms.location.LocationSettingsResponse;
import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.karumi.dexter.Dexter;
import com.karumi.dexter.MultiplePermissionsReport;
import com.karumi.dexter.PermissionToken;
import com.karumi.dexter.listener.PermissionDeniedResponse;
import com.karumi.dexter.listener.PermissionRequest;
import com.karumi.dexter.listener.multi.MultiplePermissionsListener;
import com.orhanobut.hawk.Hawk;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class MainActivity extends BaseActivity {
    private static final String TAG = "MainActivity";
    private static List<Dialog> dialogs = new ArrayList();
    private TurnOffAppReceiver destroyReceiver;
    private LocationReceiver locationReceiver;
    private boolean openedSettings;
    private MainPresenter presenter;
    private SocketReceiver socketReceiver;
    private boolean receiversRegistered = false;
    private int progressStatus = 0;

    @Override // com.application.radriver.views.base.BaseActivity, androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        setContentView(R.layout.activity_main);
        if (((String) Hawk.get(Constants.USER_TOKEN_KEY)) == null) {
            navigateToActivity(LoginActivity.class, this);
            return;
        }
        if (!Functions.isNetworkAvailable(this)) {
            super.showMissingNetworkView();
            return;
        }
        showLoader();
        this.presenter = new MainPresenter(this, new MainView());
        getSupportFragmentManager().beginTransaction().replace(R.id.container_frame, this.presenter.getView()).commit();
        this.destroyReceiver = new TurnOffAppReceiver(this.presenter);
        this.locationReceiver = new LocationReceiver(this.presenter);
        this.socketReceiver = new SocketReceiver(this.presenter);
        if (Build.VERSION.SDK_INT >= 26) {
            registerReceiver(this.destroyReceiver, new IntentFilter(Constants.ACTION_CLOSE_APP), 4);
            registerReceiver(this.locationReceiver, new IntentFilter(Constants.ACTION_SEND_LOCATION), 4);
            registerReceiver(this.socketReceiver, new IntentFilter(Constants.ACTION_START_SOCKET), 4);
            this.receiversRegistered = true;
        }
        Log.d("myTag", "All receivers are registered!");
    }

    @Override // androidx.activity.ComponentActivity, android.app.Activity
    public void onBackPressed() {
        this.presenter.processBackPressed();
    }

    @Override // androidx.fragment.app.FragmentActivity, android.app.Activity
    protected void onResume() {
        super.onResume();
        MainPresenter mainPresenter = this.presenter;
        if (mainPresenter != null) {
            mainPresenter.processActivityResumed(this.openedSettings);
            this.openedSettings = false;
        }
    }

    @Override // androidx.fragment.app.FragmentActivity, android.app.Activity
    protected void onPause() {
        super.onPause();
        MainPresenter mainPresenter = this.presenter;
        if (mainPresenter != null) {
            mainPresenter.processActivityPaused();
        }
    }

    @Override // androidx.appcompat.app.AppCompatActivity, androidx.fragment.app.FragmentActivity, android.app.Activity
    protected void onDestroy() {
        super.onDestroy();
        try {
            unregisterReceiver(this.destroyReceiver);
            Log.d("myTag", "destroyReceiver unregistered");
        } catch (Throwable th) {
            th.getStackTrace();
        }
        try {
            unregisterReceiver(this.locationReceiver);
            Log.d("myTag", "locationReceiver unregistered");
        } catch (Throwable th2) {
            th2.getStackTrace();
        }
        try {
            unregisterReceiver(this.socketReceiver);
            Log.d("myTag", "socketReceiver unregistered");
        } catch (Throwable th3) {
            th3.getStackTrace();
        }
        stopLocationService();
        stopSocketService();
        MainPresenter mainPresenter = this.presenter;
        if (mainPresenter != null) {
            mainPresenter.processActivityDestroyed();
        }
        Hawk.delete(Constants.CURRENT_STATE_KEY);
    }

    @Override // com.application.radriver.views.base.BaseActivity, androidx.fragment.app.FragmentActivity, androidx.activity.ComponentActivity, android.app.Activity
    protected void onActivityResult(int i, int i2, Intent intent) {
        super.onActivityResult(i, i2, intent);
        if (i == 665) {
            this.presenter.processRequestGps(i2);
        } else {
            if (i != 676) {
                return;
            }
            this.presenter.processRequestGpsPermission();
        }
    }

    public void setupDrawer() {
        Toolbar toolbar = (Toolbar) findViewById(R.id.drawer_toolbar);
        MainPresenter mainPresenter = this.presenter;
        mainPresenter.setDrawer(DrawerFactory.getDrawer(this, mainPresenter, toolbar));
    }

    public void requestPermissions() {
        Dexter.withContext(this).withPermissions("android.permission.ACCESS_FINE_LOCATION").withListener(new MultiplePermissionsListener() { // from class: com.application.radriver.views.main.MainActivity.1
            @Override // com.karumi.dexter.listener.multi.MultiplePermissionsListener
            public void onPermissionsChecked(MultiplePermissionsReport multiplePermissionsReport) {
                List<PermissionDeniedResponse> deniedPermissionResponses = multiplePermissionsReport.getDeniedPermissionResponses();
                if (deniedPermissionResponses.size() > 0) {
                    MainActivity.this.presenter.processPermissionDeniedResponse(deniedPermissionResponses.get(0));
                }
            }

            @Override // com.karumi.dexter.listener.multi.MultiplePermissionsListener
            public void onPermissionRationaleShouldBeShown(List<PermissionRequest> list, PermissionToken permissionToken) {
                MainActivity.this.presenter.processPermissionRationaleShouldBeShown(permissionToken);
            }
        }).onSameThread().check();
    }

    public void showSettingsDialog() {
        new AlertDialog.Builder(this).setTitle(getString(R.string.needed_permission)).setMessage(getString(R.string.needed_permission_msg)).setPositiveButton(getText(R.string.to_settings), new DialogInterface.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda5
            @Override // android.content.DialogInterface.OnClickListener
            public final void onClick(DialogInterface dialogInterface, int i) {
                this.f$0.m242lambda$showSettingsDialog$0$comapplicationradriverviewsmainMainActivity(dialogInterface, i);
            }
        }).setNegativeButton(getText(R.string.cancel), new DialogInterface.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda6
            @Override // android.content.DialogInterface.OnClickListener
            public final void onClick(DialogInterface dialogInterface, int i) {
                this.f$0.m243lambda$showSettingsDialog$1$comapplicationradriverviewsmainMainActivity(dialogInterface, i);
            }
        }).show();
    }

    /* JADX INFO: renamed from: lambda$showSettingsDialog$0$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m242lambda$showSettingsDialog$0$comapplicationradriverviewsmainMainActivity(DialogInterface dialogInterface, int i) {
        dialogInterface.cancel();
        this.presenter.processSettingsDialog(true);
    }

    /* JADX INFO: renamed from: lambda$showSettingsDialog$1$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m243lambda$showSettingsDialog$1$comapplicationradriverviewsmainMainActivity(DialogInterface dialogInterface, int i) {
        dialogInterface.cancel();
        this.presenter.processSettingsDialog(false);
    }

    public void openSettings() {
        Intent intent = new Intent();
        intent.setAction("android.settings.APPLICATION_DETAILS_SETTINGS").setFlags(268435456).setData(Uri.fromParts("package", BuildConfig.APPLICATION_ID, null));
        startActivity(intent);
        this.openedSettings = true;
    }

    public void requestGps(PendingIntent pendingIntent) {
        try {
            startIntentSenderForResult(pendingIntent.getIntentSender(), Constants.REQUEST_GPS, null, 0, 0, 0);
        } catch (IntentSender.SendIntentException unused) {
            Log.i(TAG, "PendingIntent unable to execute request.");
        }
    }

    public void setupLocationService() {
        LocationServices.getSettingsClient((Activity) this).checkLocationSettings(new LocationSettingsRequest.Builder().addLocationRequest(new LocationRequest().setInterval(3000L).setPriority(100)).build()).addOnSuccessListener(new OnSuccessListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda7
            @Override // com.google.android.gms.tasks.OnSuccessListener
            public final void onSuccess(Object obj) {
                this.f$0.m234lambda$setupLocationService$2$comapplicationradriverviewsmainMainActivity((LocationSettingsResponse) obj);
            }
        }).addOnFailureListener(new OnFailureListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda8
            @Override // com.google.android.gms.tasks.OnFailureListener
            public final void onFailure(Exception exc) {
                this.f$0.m235lambda$setupLocationService$3$comapplicationradriverviewsmainMainActivity(exc);
            }
        });
    }

    /* JADX INFO: renamed from: lambda$setupLocationService$2$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m234lambda$setupLocationService$2$comapplicationradriverviewsmainMainActivity(LocationSettingsResponse locationSettingsResponse) {
        Log.d(TAG, "All location settings are satisfied.");
        this.presenter.processGpsSetup(null);
    }

    /* JADX INFO: renamed from: lambda$setupLocationService$3$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m235lambda$setupLocationService$3$comapplicationradriverviewsmainMainActivity(Exception exc) {
        int statusCode = ((ApiException) exc).getStatusCode();
        if (statusCode == 6) {
            Log.i(TAG, "Location settings are not satisfied. Attempting to upgrade location settings.");
            this.presenter.processGpsSetup(((ResolvableApiException) exc).getResolution());
        } else {
            if (statusCode != 8502) {
                return;
            }
            Log.e(TAG, "Location settings are inadequate, and cannot be fixed here. Fix in Settings.");
        }
    }

    public void showLastOrderContainer() {
        findViewById(R.id.fragment_last_order_layout).setVisibility(0);
    }

    public void hideLastOrderContainer() {
        findViewById(R.id.fragment_last_order_layout).setVisibility(4);
    }

    public void getLastOrderData() {
        String string;
        if (Hawk.get(Constants.LAST_ORDER_KEY) != null) {
            showLastOrderContainer();
            try {
                JSONObject jSONObject = new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY).toString());
                if (jSONObject.has("client_address")) {
                    ((TextView) findViewById(R.id.address)).setText(jSONObject.getString("client_address"));
                }
                if (jSONObject.has(NotificationCompat.CATEGORY_STATUS)) {
                    string = jSONObject.getString(NotificationCompat.CATEGORY_STATUS);
                    String[] stringArray = getResources().getStringArray(R.array.order_status_keys);
                    String[] stringArray2 = getResources().getStringArray(R.array.order_status_values);
                    HashMap map = new HashMap();
                    for (int i = 0; i < stringArray.length; i++) {
                        map.put(stringArray[i], stringArray2[i]);
                    }
                    ((TextView) findViewById(R.id.status)).setText((CharSequence) map.get(string));
                } else {
                    string = null;
                }
                if (string == null || Integer.parseInt(string) < 5) {
                    return;
                }
                findViewById(R.id.last_order_details).setVisibility(4);
            } catch (Throwable th) {
                Log.e("myTag", "json exception BJJ: " + th.toString());
            }
        }
    }

    public void closeDialogs() {
        for (Dialog dialog : dialogs) {
            if (dialog.isShowing()) {
                dialog.dismiss();
            }
        }
        dialogs = new ArrayList();
    }

    public void showDialog(String str) {
        try {
            final JSONObject jSONObject = new JSONObject(str);
            AlertDialog.Builder builder = new AlertDialog.Builder(this);
            View viewInflate = getLayoutInflater().inflate(R.layout.dialog_order, (ViewGroup) null);
            ((TextView) viewInflate.findViewById(R.id.client_address)).setText(jSONObject.getString("client_address"));
            final ProgressBar progressBar = (ProgressBar) viewInflate.findViewById(R.id.progressBar);
            progressBar.setScaleY(3.0f);
            TableRow tableRow = (TableRow) viewInflate.findViewById(R.id.info_wrapper);
            if (jSONObject.has("info")) {
                tableRow.setVisibility(0);
                ((TextView) viewInflate.findViewById(R.id.info)).setText(jSONObject.getString("info"));
            } else {
                tableRow.setVisibility(8);
            }
            TableRow tableRow2 = (TableRow) viewInflate.findViewById(R.id.features_wrapper);
            if (jSONObject.has("features_names")) {
                tableRow2.setVisibility(0);
                ((TextView) viewInflate.findViewById(R.id.features_names)).setText(jSONObject.getString("features_names"));
            } else {
                tableRow2.setVisibility(8);
            }
            builder.setView(viewInflate);
            builder.setIcon(android.R.drawable.ic_dialog_alert);
            final android.app.AlertDialog alertDialogCreate = builder.create();
            alertDialogCreate.setCanceledOnTouchOutside(false);
            dialogs.add(alertDialogCreate);
            alertDialogCreate.show();
            new Thread(new Runnable() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda9
                @Override // java.lang.Runnable
                public final void run() {
                    this.f$0.m236lambda$showDialog$4$comapplicationradriverviewsmainMainActivity(progressBar, alertDialogCreate);
                }
            }).start();
            ((Button) viewInflate.findViewById(R.id.order_ignore_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda10
                @Override // android.view.View.OnClickListener
                public final void onClick(View view) {
                    this.f$0.m237lambda$showDialog$5$comapplicationradriverviewsmainMainActivity(alertDialogCreate, view);
                }
            });
            ((Button) viewInflate.findViewById(R.id.order_accept_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda1
                @Override // android.view.View.OnClickListener
                public final void onClick(View view) {
                    this.f$0.m238lambda$showDialog$6$comapplicationradriverviewsmainMainActivity(jSONObject, view);
                }
            });
        } catch (Throwable th) {
            Log.e("myTag", "showDialog: " + th.toString());
        }
    }

    /* JADX INFO: renamed from: lambda$showDialog$4$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m236lambda$showDialog$4$comapplicationradriverviewsmainMainActivity(ProgressBar progressBar, Dialog dialog) {
        this.progressStatus = 0;
        while (true) {
            int i = this.progressStatus;
            if (i >= 100) {
                return;
            }
            int i2 = i + 1;
            this.progressStatus = i2;
            progressBar.setProgress(i2);
            try {
                Thread.sleep(500L);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
            if (this.progressStatus == 99) {
                if (dialog.isShowing()) {
                    dialog.dismiss();
                }
                hideOrderNotification(Integer.valueOf(Constants.NOTIFICATION_ORDERS_ID));
                this.presenter.getLastOrderData();
            }
        }
    }

    /* JADX INFO: renamed from: lambda$showDialog$5$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m237lambda$showDialog$5$comapplicationradriverviewsmainMainActivity(Dialog dialog, View view) {
        Log.d("myTag", "cancel click");
        Log.d("myTag", "dialog 2: " + dialog.toString());
        closeDialogs();
        hideOrderNotification(Integer.valueOf(Constants.NOTIFICATION_ORDERS_ID));
        this.presenter.getLastOrderData();
    }

    /* JADX INFO: renamed from: lambda$showDialog$6$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m238lambda$showDialog$6$comapplicationradriverviewsmainMainActivity(JSONObject jSONObject, View view) {
        this.presenter.setWorkingStatus(false);
        closeDialogs();
        hideOrderNotification(Integer.valueOf(Constants.NOTIFICATION_ORDERS_ID));
        new SocketService().acceptOrder(jSONObject);
        showOrderDialog(jSONObject);
        this.presenter.getLastOrderData();
    }

    public void showOrderDialog(JSONObject jSONObject) {
        try {
            final Integer numValueOf = Integer.valueOf(jSONObject.getInt("id"));
            final SocketService socketService = new SocketService();
            AlertDialog.Builder builder = new AlertDialog.Builder(this);
            View viewInflate = getLayoutInflater().inflate(R.layout.dialog_order_accepted, (ViewGroup) null);
            ((TextView) viewInflate.findViewById(R.id.client_address)).setText(jSONObject.getString("client_address"));
            try {
                ((TextView) viewInflate.findViewById(R.id.client_phone)).setText(jSONObject.getString("client_phone"));
            } catch (Throwable unused) {
                Log.d("myTag", "MainView: problem pri izkarvaneto na telefon");
            }
            TableRow tableRow = (TableRow) viewInflate.findViewById(R.id.discount_wrapper);
            if (jSONObject.has("discount")) {
                tableRow.setVisibility(0);
                ((TextView) viewInflate.findViewById(R.id.discount)).setText(jSONObject.getString("discount"));
            } else {
                tableRow.setVisibility(8);
            }
            TableRow tableRow2 = (TableRow) viewInflate.findViewById(R.id.info_wrapper);
            if (jSONObject.has("info")) {
                tableRow2.setVisibility(0);
                ((TextView) viewInflate.findViewById(R.id.info)).setText(jSONObject.getString("info"));
            } else {
                tableRow2.setVisibility(8);
            }
            TableRow tableRow3 = (TableRow) viewInflate.findViewById(R.id.features_wrapper);
            if (jSONObject.has("features_names")) {
                tableRow3.setVisibility(0);
                ((TextView) viewInflate.findViewById(R.id.features_names)).setText(jSONObject.getString("features_names"));
            } else {
                tableRow3.setVisibility(8);
            }
            builder.setView(viewInflate);
            builder.setIcon(android.R.drawable.ic_dialog_alert);
            android.app.AlertDialog alertDialogCreate = builder.create();
            alertDialogCreate.setCanceledOnTouchOutside(false);
            dialogs.add(alertDialogCreate);
            alertDialogCreate.show();
            final Intent intent = new Intent("android.intent.action.VIEW", Uri.parse("google.navigation:q=" + jSONObject.getString("client_lat") + "," + jSONObject.getString("client_lng")));
            intent.setPackage("com.google.android.apps.maps");
            ((Button) viewInflate.findViewById(R.id.order_navigate_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda2
                @Override // android.view.View.OnClickListener
                public final void onClick(View view) {
                    this.f$0.m239lambda$showOrderDialog$7$comapplicationradriverviewsmainMainActivity(intent, view);
                }
            });
            ((Button) viewInflate.findViewById(R.id.order_status_cancel_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda3
                @Override // android.view.View.OnClickListener
                public final void onClick(View view) {
                    this.f$0.m240lambda$showOrderDialog$8$comapplicationradriverviewsmainMainActivity(socketService, numValueOf, view);
                }
            });
            ((Button) viewInflate.findViewById(R.id.order_status_done_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainActivity$$ExternalSyntheticLambda4
                @Override // android.view.View.OnClickListener
                public final void onClick(View view) {
                    this.f$0.m241lambda$showOrderDialog$9$comapplicationradriverviewsmainMainActivity(socketService, numValueOf, view);
                }
            });
        } catch (Throwable th) {
            Log.e("myTag", "showOrderDialog exception: " + th.toString());
        }
    }

    /* JADX INFO: renamed from: lambda$showOrderDialog$7$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m239lambda$showOrderDialog$7$comapplicationradriverviewsmainMainActivity(Intent intent, View view) {
        startActivity(intent);
    }

    /* JADX INFO: renamed from: lambda$showOrderDialog$8$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m240lambda$showOrderDialog$8$comapplicationradriverviewsmainMainActivity(SocketService socketService, Integer num, View view) {
        Log.d("myTag", "MainView: hideDialog Cancel");
        this.presenter.setWorkingStatus(true);
        closeDialogs();
        socketService.changeOrderStatus(num, 5);
        this.presenter.getLastOrderData();
    }

    /* JADX INFO: renamed from: lambda$showOrderDialog$9$com-application-radriver-views-main-MainActivity, reason: not valid java name */
    /* synthetic */ void m241lambda$showOrderDialog$9$comapplicationradriverviewsmainMainActivity(SocketService socketService, Integer num, View view) {
        this.presenter.setWorkingStatus(true);
        Log.d("myTag", "MainView: hideDialog Accept");
        closeDialogs();
        socketService.changeOrderStatus(num, 3);
        this.presenter.getLastOrderData();
    }

    public void hideOrderNotification(Integer num) {
        new NotificationFactory(this).hide(num.intValue());
    }

    public void addNotificationForCanceledOrder() {
        new NotificationFactory(this).notifyWithActions(Constants.NOTIFICATION_ORDERS_ID, getString(R.string.app_name), getString(R.string.new_order_cancel_notification), false, false, NotificationCompat.CATEGORY_EVENT, Constants.NOTIFICATION_ORDERS_GROUP_ID, null, null, true);
    }
}
