type ContentRow = {
    type: 'description';
    data: string;
} | {
    type: 'h2';
    data: string;
} | {
    type: 'paragraph';
    data: string;
} | {
    type: 'image';
    data: {
        src: string;
        alt: string;
    };
};
interface PostItem {
    title: string;
    link: string;
    summary: string;
    image: string;
    details: ContentRow[];
}
export declare class ScraperService {
    private scrapeDetailPage;
    scrape(url: string): Promise<PostItem[]>;
}
export {};
