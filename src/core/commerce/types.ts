export interface CatalogOffer {
    approved: boolean;
    configured: boolean;
    estimate?: {
        unitMinor: number;
        materials: string[];
        printHours: number;
        leadDays: number;
    };
}
export interface ModelSummary {
    id: string;
    title: string;
    slug: string;
    image: string | null;
    images?: string[];
    creator: string;
    downloads: number;
    likes: number;
    offer?: CatalogOffer;
}
export interface PrintProfile {
    id: string;
    title: string;
    seconds: number;
    grams: number;
    materials: string[];
    printers: string[];
    plates: number;
    image?: string | null;
    creator?: string;
    designer?: boolean;
    isDefault?: boolean;
    rating?: number;
    ratingCount?: number;
    layerHeight?: string;
    wallLoops?: string;
    infill?: string;
    needsAms?: boolean;
    /** Measured by the studio, not published by the model's creator. */
    studio?: boolean;
    description?: string;
}
export interface ModelDetail extends ModelSummary {
    description: string;
    images: string[];
    tags: string[];
    license: string;
    profiles: PrintProfile[];
    sourceUrl: string;
    descriptionContent?: DescriptionNode[];
    files?: ModelFile[];
    buildParts?: BuildPart[];
    defaultProfileId?: string;
}
export type PrintOrderModel = Pick<ModelDetail, "id" | "title" | "image" | "profiles" | "sourceUrl" | "defaultProfileId">;
export interface DescriptionNode {
    tag: string;
    text?: string;
    href?: string;
    src?: string;
    alt?: string;
    children?: DescriptionNode[];
}
export interface ModelFile {
    id: string;
    name: string;
    format: string;
    kind: "model" | "guide" | "other";
    bytes?: number;
    url: string | null;
}
export interface BuildPart {
    id: string;
    name: string;
    variant: string;
    quantity: number;
    kind: "hardware" | "filament" | "material";
    url: string | null;
}
export interface CartItem {
    key: string;
    modelId: string;
    profileId: string;
    title: string;
    profileTitle: string;
    image: string | null;
    quantity: number;
    sku?: string;
    color?: string;
}
export interface Pricing {
    materialPerGram: number;
    machinePerHour: number;
    setup: number;
    markupPercent: number;
    minimum: number;
    leadDays: number;
}
export interface Estimate {
    unitMinor: number;
    totalMinor: number;
    printHours: number;
    quantity: number;
}
export interface OrderLine extends CartItem, Estimate {
    sourceUrl: string;
    grams: number;
    seconds: number;
    materials: string[];
    license: string;
    specification?: { dimensions: string; includes: string; instructions: string; material: string };
}
export interface Order {
    id: string;
    invoice_number: string;
    created_at: string;
    user_id: string;
    status: string;
    revision?: number;
    payment_status: string;
    currency: string;
    subtotal_minor?: number;
    tax_minor?: number;
    tax_label?: string;
    tax_rate_bps?: number;
    total_minor: number;
    customer: {
        name: string;
        email: string;
        phone: string;
        notes?: string;
        deliveryAddress?: { street: string; city: string; landmark?: string; country?: "NP"; district?: string };
    };
    items: OrderLine[];
    business: {
        name: string;
        address: string;
        email: string;
        taxId?: string;
    };
    lead_days: number;
    fulfillment?: { city: string; instructions: string; contact: string; paymentMethod: "cash_pickup" | "bank_transfer" | "cash_delivery"; deliveryCoverage?: "cities" | "nepal"; deliveryCities?: string[]; deliveryFeeMinor?: number; deliveryWeightGrams?: number; paymentInstructions: string; cancellationPolicy: string; returnsPolicy: string; privacyPolicy?: string };
    events?: { id?: number; at: string; status: string; payment_status: string; note: string }[];
    production?: { operator: string; printer: string; note: string; paymentReference: string; readyDate: string };
    cancellation_request?: string;
}
