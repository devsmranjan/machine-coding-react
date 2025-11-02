export type TProduct = {
    id: number | string;
    title: string;
    description: string;
    price: number;
    thumbnail: string;
};

export type TProductResponse = {
    products: TProduct[];
    total: number;
    skip: number;
    limit: number;
};
