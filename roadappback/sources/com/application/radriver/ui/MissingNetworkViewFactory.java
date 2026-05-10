package com.application.radriver.ui;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentActivity;
import com.application.radriver.R;
import com.application.radriver.utils.Functions;
import java.util.Objects;

/* JADX INFO: loaded from: classes.dex */
public class MissingNetworkViewFactory extends Fragment {
    @Override // androidx.fragment.app.Fragment
    public View onCreateView(LayoutInflater layoutInflater, ViewGroup viewGroup, Bundle bundle) {
        return layoutInflater.inflate(R.layout.fragment_missing_network_view, viewGroup, false);
    }

    @Override // androidx.fragment.app.Fragment
    public void onViewCreated(View view, Bundle bundle) {
        super.onViewCreated(view, bundle);
        ((Button) view.findViewById(R.id.retry_btn)).setOnClickListener(new View.OnClickListener() { // from class: com.application.radriver.ui.MissingNetworkViewFactory$$ExternalSyntheticLambda0
            @Override // android.view.View.OnClickListener
            public final void onClick(View view2) {
                this.f$0.m233lambda$onViewCreated$0$comapplicationradriveruiMissingNetworkViewFactory(view2);
            }
        });
    }

    /* JADX INFO: renamed from: lambda$onViewCreated$0$com-application-radriver-ui-MissingNetworkViewFactory, reason: not valid java name */
    /* synthetic */ void m233lambda$onViewCreated$0$comapplicationradriveruiMissingNetworkViewFactory(View view) {
        if (Functions.isNetworkAvailable((Context) Objects.requireNonNull(getContext()))) {
            startActivity(new Intent(getContext(), ((FragmentActivity) Objects.requireNonNull(getActivity())).getClass()));
        } else {
            Functions.showLongMsg(getContext(), getString(R.string.turn_on_network));
        }
    }
}
