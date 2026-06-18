import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const collection = searchParams.get('collection') || '';
    const sortBy = searchParams.get('sortBy') || 'name';
    const order = searchParams.get('order') || 'asc';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build filter object
    const where: Prisma.ProductWhereInput = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      // Could be UUID or slug/name depending on client, assuming it's UUID ID now
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
      if (isUuid) {
        where.categoryId = category;
      } else {
        where.category = {
          OR: [
            { slug: category.toLowerCase() },
            { name: { contains: category, mode: 'insensitive' } }
          ]
        };
      }
    }

    if (collection) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(collection);
      if (isUuid) {
        where.collections = { some: { id: collection } };
      } else {
        where.collections = {
          some: {
            OR: [
              { slug: collection.toLowerCase() },
              { name: { contains: collection, mode: 'insensitive' } }
            ]
          }
        };
      }
    }

    // Build sort object
    const orderBy: Prisma.ProductOrderByWithRelationInput = {};
    if (sortBy === 'name') orderBy.name = order as 'asc' | 'desc';
    if (sortBy === 'price') orderBy.price = order as 'asc' | 'desc';
    if (sortBy === 'stock') orderBy.stock = order as 'asc' | 'desc';
    if (sortBy === 'createdAt') orderBy.createdAt = order as 'asc' | 'desc';

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true, icon: true } },
          collections: { select: { id: true, name: true, slug: true, icon: true } }
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where })
    ]);

    return NextResponse.json({
      products,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Fetch products error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token =
      request.cookies.get('authToken')?.value ||
      request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { verifyToken } = await import('@/lib/auth');
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validate category exists
    if (body.categoryId) {
      const categoryExists = await prisma.category.findUnique({ where: { id: body.categoryId } });
      if (!categoryExists) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'categoryId is required' },
        { status: 400 }
      );
    }

    // Prepare collections connection
    const collectionsToConnect = body.collections && body.collections.length > 0
      ? { connect: body.collections.map((id: string) => ({ id })) }
      : undefined;

    const product = await prisma.product.create({
      data: {
        name: body.name,
        sku: body.sku,
        description: body.description,
        price: body.price,
        stock: body.stock,
        image: body.image,
        categoryId: body.categoryId,
        collections: collectionsToConnect
      },
      include: {
        category: true,
        collections: true
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A product with this SKU already exists.' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || 'Failed to create product' },
      { status: 500 }
    );
  }
}
