package com.application.radriver.models;

import android.graphics.Bitmap;

/* JADX INFO: loaded from: classes.dex */
public class Truck {
    private String companyName;
    private int id;
    private String logo;
    private Bitmap logoBitmap;
    private String phone;
    private String regNumber;

    public Truck(int i, String str, String str2, String str3, String str4) {
        this.id = i;
        this.regNumber = str;
        this.companyName = str2;
        this.logo = str3;
        this.phone = str4;
    }

    public int getId() {
        return this.id;
    }

    public String getRegNumber() {
        return this.regNumber;
    }

    public String getCompanyName() {
        return this.companyName;
    }

    public String getLogoUrl() {
        return this.logo;
    }

    public String getPhone() {
        return this.phone;
    }

    public void setLogoBitmap(Bitmap bitmap) {
        this.logoBitmap = bitmap;
    }

    public Bitmap getLogoBitmap() {
        return this.logoBitmap;
    }
}
