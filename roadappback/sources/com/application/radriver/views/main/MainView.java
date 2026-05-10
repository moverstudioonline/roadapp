package com.application.radriver.views.main;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.graphics.Color;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CompoundButton;
import android.widget.ImageView;
import android.widget.RemoteViews;
import androidx.fragment.app.Fragment;
import com.application.radriver.R;
import com.application.radriver.models.CurrentState;
import com.application.radriver.ui.RoadAssistanceWidget;
import com.application.radriver.utils.Constants;
import com.google.android.material.switchmaterial.SwitchMaterial;
import com.orhanobut.hawk.Hawk;
import java.util.Objects;
import org.json.JSONObject;

/* JADX INFO: loaded from: classes.dex */
public class MainView extends Fragment implements CompoundButton.OnCheckedChangeListener {
    private ImageView ivTaxiStatus;
    private MainPresenter presenter;
    private SwitchMaterial swFree;
    private SwitchMaterial swWorking;

    @Override // androidx.fragment.app.Fragment
    public View onCreateView(LayoutInflater layoutInflater, ViewGroup viewGroup, Bundle bundle) {
        return layoutInflater.inflate(R.layout.fragment_main_view, viewGroup, false);
    }

    @Override // androidx.fragment.app.Fragment
    public void onViewCreated(View view, Bundle bundle) {
        super.onViewCreated(view, bundle);
        try {
            this.presenter.hideLastOrderContainer();
        } catch (Throwable unused) {
            Log.e("myTag", "hideLastOrderContainer exception");
        }
        this.swWorking = (SwitchMaterial) view.findViewById(R.id.working_sw);
        this.swFree = (SwitchMaterial) view.findViewById(R.id.free_sw);
        this.ivTaxiStatus = (ImageView) view.findViewById(R.id.taxi_status_iv);
        this.swWorking.setOnCheckedChangeListener(this);
        this.swFree.setOnCheckedChangeListener(this);
        ((View) Objects.requireNonNull(getView())).findViewById(R.id.last_order_details).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.views.main.MainView$$ExternalSyntheticLambda0
            @Override // android.view.View.OnClickListener
            public final void onClick(View view2) {
                this.f$0.m245lambda$onViewCreated$0$comapplicationradriverviewsmainMainView(view2);
            }
        });
        if (bundle == null) {
            this.presenter.start();
        }
    }

    /* JADX INFO: renamed from: lambda$onViewCreated$0$com-application-radriver-views-main-MainView, reason: not valid java name */
    /* synthetic */ void m245lambda$onViewCreated$0$comapplicationradriverviewsmainMainView(View view) {
        if (Hawk.get(Constants.LAST_ORDER_KEY) != null) {
            try {
                this.presenter.showOrderDialog(new JSONObject(Hawk.get(Constants.LAST_ORDER_KEY).toString()));
            } catch (Throwable unused) {
                Log.e("myTag", "more info pressed exception");
            }
        }
    }

    public void setPresenter(MainPresenter mainPresenter) {
        this.presenter = mainPresenter;
    }

    public void loadUiState(CurrentState currentState) {
        this.swWorking.performClick();
        this.swWorking.setChecked(currentState.isWorking());
        this.swFree.setChecked(currentState.isFree());
    }

    public void resetUiState() {
        this.swWorking.setChecked(false);
        this.swFree.setEnabled(false);
        this.swFree.setChecked(true);
        this.ivTaxiStatus.animate().setDuration(1000L).alpha(0.0f);
        updateCurrentState(false, true);
    }

    public void rotateRoadAssistance(float f) {
        this.ivTaxiStatus.animate().setDuration(1000L).rotation(f);
    }

    public void updateCurrentState(boolean z, boolean z2) {
        AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(getContext());
        RemoteViews remoteViews = new RemoteViews(getContext().getPackageName(), R.layout.road_assistance_widget);
        ComponentName componentName = new ComponentName(getContext(), (Class<?>) RoadAssistanceWidget.class);
        if (!z) {
            remoteViews.setViewVisibility(R.id.btnworking, 8);
            remoteViews.setViewVisibility(R.id.btnnotworking, 8);
            Hawk.delete(Constants.CURRENT_STATE_KEY);
        } else {
            remoteViews.setViewVisibility(R.id.btnworking, 0);
            remoteViews.setViewVisibility(R.id.btnnotworking, 0);
            remoteViews.setInt(R.id.btnworking, "setBackgroundColor", android.R.color.transparent);
            remoteViews.setInt(R.id.btnnotworking, "setBackgroundColor", android.R.color.transparent);
            if (z2) {
                remoteViews.setInt(R.id.btnworking, "setBackgroundColor", Color.parseColor("#50008000"));
            } else {
                remoteViews.setInt(R.id.btnnotworking, "setBackgroundColor", Color.parseColor("#50ff0000"));
            }
            Hawk.put(Constants.CURRENT_STATE_KEY, new CurrentState(true, z2));
        }
        appWidgetManager.updateAppWidget(componentName, remoteViews);
    }

    @Override // android.widget.CompoundButton.OnCheckedChangeListener
    public void onCheckedChanged(CompoundButton compoundButton, boolean z) {
        int id = compoundButton.getId();
        if (id == R.id.free_sw) {
            if (z) {
                this.ivTaxiStatus.setImageResource(R.drawable.taxi_free);
                this.presenter.setIsFree(true);
                updateCurrentState(true, true);
                return;
            } else {
                this.ivTaxiStatus.setImageResource(R.drawable.taxi_busy);
                this.presenter.setIsFree(false);
                updateCurrentState(true, false);
                return;
            }
        }
        if (id != R.id.working_sw) {
            return;
        }
        if (z) {
            if (Hawk.get(Constants.LAST_ORDER_KEY) != null) {
                this.presenter.showLastOrderContainer();
                this.presenter.getLastOrderData();
            }
            if (!this.swFree.isEnabled()) {
                this.swFree.setEnabled(true);
            }
            this.ivTaxiStatus.animate().setDuration(1000L).alpha(1.0f);
            this.presenter.setIsWorking(true);
            updateCurrentState(true, this.swFree.isChecked());
            return;
        }
        this.presenter.hideLastOrderContainer();
        this.swFree.setChecked(true);
        this.swFree.setEnabled(false);
        this.ivTaxiStatus.animate().setDuration(1000L).alpha(0.0f);
        this.presenter.setIsWorking(false);
        updateCurrentState(false, this.swFree.isChecked());
    }

    public void setWorkingStatus(Boolean bool) {
        this.ivTaxiStatus.setImageResource(R.drawable.taxi_free);
        this.presenter.setIsFree(bool.booleanValue());
        updateCurrentState(true, bool.booleanValue());
        this.swFree.setChecked(bool.booleanValue());
    }

    public void triggerWorkingSwitch() {
        this.swWorking.setChecked(true);
    }
}
