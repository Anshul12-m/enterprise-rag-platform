import api from "../api/axiosInstance";


// Platform Overview

export const getPlatformOverview = async () => {

    const response = await api.get("/admin/overview");

    return response.data;

};


// Get All Organizations

export const getAllOrganizations = async () => {

    const response = await api.get(
        "/admin/organizations"
    );

    return response.data;

};


// Get Organization Details

export const getOrganizationDetails = async (id) => {

    const response = await api.get(
        `/admin/organizations/${id}`
    );

    return response.data;

};


// Update Organization Status

export const updateOrganizationStatus = async (
    id,
    status
) => {

    const response = await api.patch(
        `/admin/organizations/${id}/status`,
        { status }
    );

    return response.data;

};


// Update Subscription Plan

export const updateSubscriptionPlan = async (
    id,
    subscriptionPlan
) => {

    const response = await api.patch(
        `/admin/organizations/${id}/subscription`,
        { subscriptionPlan }
    );

    return response.data;

};


// Get All Users

export const getAllUsers = async () => {

    const response = await api.get("/admin/users");

    return response.data;

};


// Get User Details

export const getUserDetails = async (id) => {

    const response = await api.get(
        `/admin/users/${id}`
    );

    return response.data;

};


// Update User Status

export const updateUserStatus = async (
    id,
    status
) => {

    const response = await api.patch(
        `/admin/users/${id}/status`,
        { status }
    );

    return response.data;

};

// Get Organization AI Configuration

export const getOrganizationConfig = async (id) => {

    const response = await api.get(
        `/admin/organizations/${id}/config`
    );

    return response.data;

};


// Update AI Configuration

export const updateAIConfig = async (id, data) => {

    const response = await api.patch(
        `/admin/organizations/${id}/ai-config`,
        data
    );

    return response.data;

};


// Update Custom Usage Limits

export const updateUsageLimits = async (id, data) => {

    const response = await api.patch(
        `/admin/organizations/${id}/limits`,
        data
    );

    return response.data;

};


// Reset Default Subscription Limits

export const resetUsageLimits = async (id) => {

    const response = await api.delete(
        `/admin/organizations/${id}/limits`
    );

    return response.data;

};


// Get Organization Usage

export const getOrganizationUsage = async (id) => {

    const response = await api.get(
        `/admin/organizations/${id}/usage`
    );

    return response.data;

};