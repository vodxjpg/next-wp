/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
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
  sourceUrl?: Maybe<Scalars['String']['output']>;
};

export type Product = {
  __typename?: 'Product';
  id: Scalars['ID']['output'];
  image?: Maybe<MediaItem>;
  name?: Maybe<Scalars['String']['output']>;
  price?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
};

export type ProductConnection = {
  __typename?: 'ProductConnection';
  nodes?: Maybe<Array<Maybe<Product>>>;
  pageInfo?: Maybe<WpPageInfo>;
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
  products?: Maybe<ProductConnection>;
};


export type RootQueryProductsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first: Scalars['Int']['input'];
};

export type WpPageInfo = {
  __typename?: 'WPPageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
};

export type ProductsQueryVariables = Exact<{
  first: number;
  after?: string | null | undefined;
}>;


export type ProductsQuery = { products: { nodes: Array<{ id: string, name: string | null, slug: string | null, price: string | null, image: { sourceUrl: string | null } | null } | null> | null, pageInfo: { hasNextPage: boolean | null, endCursor: string | null } | null } | null };
