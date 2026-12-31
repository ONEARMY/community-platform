const NUMBER_FORMAT = new Intl.NumberFormat('en-GB');

export const formatCount = (count: number) => NUMBER_FORMAT.format(count);
