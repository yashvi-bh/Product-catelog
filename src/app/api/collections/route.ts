import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const collections = await prisma.collection.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(collections);
  } catch (error) {
    console.error('Fetch collections error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections' },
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

    if (!body.name) {
      return NextResponse.json(
        { error: 'Collection name is required' },
        { status: 400 }
      );
    }

    const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const collection = await prisma.collection.create({
      data: {
        name: body.name,
        slug: body.slug || slug,
        description: body.description || '',
        icon: body.icon || null,
        image: body.image || null,
      }
    });

    return NextResponse.json(collection, { status: 201 });
  } catch (error: any) {
    console.error('Create collection error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Collection with this name or slug already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create collection' },
      { status: 500 }
    );
  }
}
