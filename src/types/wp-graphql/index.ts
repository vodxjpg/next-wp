export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type AddToCartInput = {
  productId: Scalars['ID']['input'];
  quantity?: InputMaybe<Scalars['Int']['input']>;
  variationId?: InputMaybe<Scalars['ID']['input']>;
};

export type AddToCartPayload = {
  __typename?: 'AddToCartPayload';
  cart?: Maybe<Cart>;
};

export type Cart = {
  __typename?: 'Cart';
  total?: Maybe<Scalars['String']['output']>;
};

export type MediaItem = {
  __typename?: 'MediaItem';
  altText?: Maybe<Scalars['String']['output']>;
  sourceUrl?: Maybe<Scalars['String']['output']>;
};

export type MediaItemConnection = {
  __typename?: 'MediaItemConnection';
  nodes?: Maybe<Array<Maybe<MediaItem>>>;
};

export enum OrderbyEnum {
  Date = 'DATE',
  Popularity = 'POPULARITY',
  Price = 'PRICE',
  Rating = 'RATING',
  Title = 'TITLE'
}

export type Product = {
  __typename?: 'Product';
  databaseId?: Maybe<Scalars['Int']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  galleryImages?: Maybe<MediaItemConnection>;
  id: Scalars['ID']['output'];
  image?: Maybe<MediaItem>;
  name?: Maybe<Scalars['String']['output']>;
  onSale?: Maybe<Scalars['Boolean']['output']>;
  price?: Maybe<Scalars['String']['output']>;
  productCategories?: Maybe<ProductCategoryConnection>;
  regularPrice?: Maybe<Scalars['String']['output']>;
  salePrice?: Maybe<Scalars['String']['output']>;
  shortDescription?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
  stockQuantity?: Maybe<Scalars['Int']['output']>;
  stockStatus?: Maybe<StockStatusEnum>;
  type?: Maybe<ProductTypesEnum>;
  variations?: Maybe<ProductVariationConnection>;
};

export type ProductAttribute = {
  __typename?: 'ProductAttribute';
  name?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export type ProductAttributeConnection = {
  __typename?: 'ProductAttributeConnection';
  nodes?: Maybe<Array<Maybe<ProductAttribute>>>;
};

export type ProductCategory = {
  __typename?: 'ProductCategory';
  databaseId?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  name?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
};

export type ProductCategoryConnection = {
  __typename?: 'ProductCategoryConnection';
  nodes?: Maybe<Array<Maybe<ProductCategory>>>;
};

export type ProductConnection = {
  __typename?: 'ProductConnection';
  nodes?: Maybe<Array<Maybe<Product>>>;
  pageInfo?: Maybe<WpPageInfo>;
};

export enum ProductTypesEnum {
  External = 'EXTERNAL',
  Grouped = 'GROUPED',
  Simple = 'SIMPLE',
  Variable = 'VARIABLE',
  Variation = 'VARIATION'
}

export type ProductVariation = {
  __typename?: 'ProductVariation';
  attributes?: Maybe<ProductAttributeConnection>;
  id: Scalars['ID']['output'];
  name?: Maybe<Scalars['String']['output']>;
  price?: Maybe<Scalars['String']['output']>;
};

export type ProductVariationConnection = {
  __typename?: 'ProductVariationConnection';
  nodes?: Maybe<Array<Maybe<ProductVariation>>>;
};

export type RootMutation = {
  __typename?: 'RootMutation';
  addToCart?: Maybe<AddToCartPayload>;
};


export type RootMutationAddToCartArgs = {
  input: AddToCartInput;
};

export type RootQuery = {
  __typename?: 'RootQuery';
  productCategories?: Maybe<ProductCategoryConnection>;
  products?: Maybe<ProductConnection>;
};


export type RootQueryProductCategoriesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type RootQueryProductsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first: Scalars['Int']['input'];
  where?: InputMaybe<RootQueryToProductConnectionWhereArgs>;
};

export type RootQueryToProductConnectionWhereArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  categoryId?: InputMaybe<Scalars['Int']['input']>;
  onSale?: InputMaybe<Scalars['Boolean']['input']>;
  orderby?: InputMaybe<OrderbyEnum>;
  search?: InputMaybe<Scalars['String']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
};

export enum StockStatusEnum {
  InStock = 'IN_STOCK',
  OnBackorder = 'ON_BACKORDER',
  OutOfStock = 'OUT_OF_STOCK'
}

export type WpPageInfo = {
  __typename?: 'WPPageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
};
